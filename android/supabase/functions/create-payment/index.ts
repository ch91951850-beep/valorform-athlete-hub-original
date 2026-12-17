// create-payment: one-time + subscription checkout sessions with Stripe idempotency keys.
// - All Stripe writes use idempotencyKey so client retries never duplicate subscriptions/sessions.
// - One-time sessions set receipt_email so Stripe sends a built-in receipt automatically.
// - Subscriptions auto-cancel after `monthsCount` months via subscription_data.cancel_at.
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0?target=denonext";
import { findComingSoonItems } from "../_shared/coming-soon.ts";
import { findDisallowedPriceIds } from "../_shared/price-allowlist.ts";
import { logSecurityEvent } from "../_shared/security-log.ts";
import { DEFAULT_ORIGIN, resolveAllowedOrigin } from "../_shared/allowed-origin.ts";

const ALLOWED_ORIGINS = [
  "https://0d050adf-3df2-48ce-9517-90d1204fb5fd.lovableproject.com",
  "https://valorform-athlete-hub.lovable.app",
  "https://valorform.com",
  "https://www.valorform.com",
  "http://localhost:5173",
  "http://localhost:3000",
];

const getCorsHeaders = (origin: string | null) => {
  const ok = !!resolveAllowedOrigin(origin);
  return {
    "Access-Control-Allow-Origin": ok ? origin : ALLOWED_ORIGINS[0],
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
  };
};

const maskEmail = (e: string) => (e?.includes("@") ? e.replace(/(.{2})(.*)(@.*)/, "$1***$3") : "[invalid]");
const log = (s: string, d?: unknown) => console.log(`[CREATE-PAYMENT] ${s}${d ? ` ${JSON.stringify(d)}` : ""}`);
const emailRegex = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
const ADMIN_EMAIL = "admin@valorform.com";
// Keep in sync with the cart limits in src/contexts/CartContext.tsx.
const MAX_ONE_TIME_QTY = 10;
const MAX_SUBSCRIPTION_QTY = 1;
// Every charged line must fit in the purchase record written at checkout.
const MAX_LINES_PER_MODE = 10;

interface ItemIn {
  priceId: string;
  quantity?: number;
  name?: string;
  mode?: "payment" | "subscription";
  monthsCount?: number;
  category?: string;
  packType?: string;
  duration?: string;
}

// Deterministic checkout key — same cart + email within a short window dedupes server-side.
async function makeIdemKey(prefix: string, parts: unknown): Promise<string> {
  const enc = new TextEncoder().encode(JSON.stringify(parts));
  const digest = await crypto.subtle.digest("SHA-256", enc);
  const hex = Array.from(new Uint8Array(digest)).map(b => b.toString(16).padStart(2, "0")).join("");
  return `${prefix}_${hex.slice(0, 40)}`;
}

// Stripe processing-fee pass-through.
// Uses 2.9% + 30¢ as a conservative baseline that covers EEA card + Klarna +
// most non-domestic card scenarios. The fee is grossed-up so the seller
// receives the original subtotal net of Stripe fees:
//   total = (subtotal + fixed) / (1 - pct)
//   fee   = total - subtotal
// Fee line is added as a separate "Payment processing fee" line item so the
// customer sees it broken out at checkout.
const FEE_PCT = 0.029;
const FEE_FIXED_CENTS = 30;
// Orders with a subtotal below this threshold do NOT get the processing fee
// passed to the customer — the seller absorbs the Stripe fee on small orders.
const FEE_MIN_SUBTOTAL_CENTS = 500; // 5.00 EUR

async function buildProcessingFeeLine(
  stripe: Stripe,
  items: ItemIn[],
  recurringInterval?: "month" | "year",
): Promise<{ price_data: Stripe.Checkout.SessionCreateParams.LineItem.PriceData; quantity: number } | null> {
  if (!items.length) return null;
  let subtotal = 0;
  let currency = "eur";
  for (const it of items) {
    const price = await stripe.prices.retrieve(it.priceId);
    if (!price.unit_amount) continue;
    subtotal += price.unit_amount * (it.quantity || 1);
    currency = price.currency || currency;
  }
  if (subtotal <= 0) return null;
  // Skip the fee pass-through for small orders (< 5 EUR equivalent).
  // Seller absorbs Stripe's fee on these.
  if (subtotal < FEE_MIN_SUBTOTAL_CENTS) return null;
  const total = (subtotal + FEE_FIXED_CENTS) / (1 - FEE_PCT);
  const fee = Math.max(1, Math.ceil(total - subtotal));
  return {
    price_data: {
      currency,
      unit_amount: fee,
      product_data: {
        name: "Payment processing fee",
        description: "Covers card / wallet processing charges (2.9% + 0.30)",
      },
      ...(recurringInterval ? { recurring: { interval: recurringInterval } } : {}),
    },
    quantity: 1,
  };
}

// Every card payment asks the card's bank to confirm the cardholder (3D Secure)
// whenever the card supports it, so invented or stolen numbers are refused.
const CARD_VERIFICATION = { card: { request_three_d_secure: "any" as const } };

serve(async (req) => {
  const corsHeaders = getCorsHeaders(req.headers.get("origin"));
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    if (!stripeKey) throw new Error("STRIPE_SECRET_KEY is not set");
    const stripe = new Stripe(stripeKey, { apiVersion: "2025-08-27.basil" });

    const { items, customerEmail, customerPhone, customerName, clientIdempotencyKey, inPersonLocation } = (await req.json()) as {
      items: ItemIn[];
      customerEmail?: string;
      customerPhone?: string;
      customerName?: string;
      clientIdempotencyKey?: string;
      inPersonLocation?: string;
    };
    if (!items?.length || items.length > 50) throw new Error("Invalid items");

    // Defense-in-depth: reject Coming Soon items even if a client bypassed
    // the CartContext / Checkout client-side guards.
    const blocked = findComingSoonItems(items);
    if (blocked.length > 0) {
      await logSecurityEvent({
        event_type: "checkout_coming_soon_blocked",
        severity: "warn",
        source: "create-payment",
        request: req,
        details: { blocked: blocked.map((b) => ({ name: b.name, priceId: b.priceId })) },
      });
      return new Response(
        JSON.stringify({ error: "One or more items are not yet available for purchase (Coming Soon)." }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    // Price-ID allowlist: reject any priceId not in the known production catalog
    // (prevents checkout with arbitrary / promotional / test price IDs).
    const disallowed = findDisallowedPriceIds(items);
    if (disallowed.length > 0) {
      await logSecurityEvent({
        event_type: "checkout_disallowed_price_id",
        severity: "warn",
        source: "create-payment",
        request: req,
        details: { disallowed },
      });
      return new Response(
        JSON.stringify({ error: "Invalid price ID." }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    let email: string | undefined;
    if (customerEmail) {
      if (typeof customerEmail !== "string" || customerEmail.length > 254 || !emailRegex.test(customerEmail)) {
        throw new Error("Invalid email format");
      }
      email = customerEmail.trim().toLowerCase();
      log("email", { masked: maskEmail(email) });
    }

    const phone = typeof customerPhone === "string"
      ? customerPhone.trim().slice(0, 32).replace(/[^\d+\-\s()]/g, "")
      : undefined;
    const name = typeof customerName === "string"
      ? customerName.trim().slice(0, 120)
      : undefined;

    // Quantity rules are decided here, never by the request:
    //  - the same price sent on several lines is merged, so the limit applies
    //    to the total charged per price (splitting lines cannot exceed it);
    //  - whether a price is a plan comes from Stripe, not from the claimed mode;
    //  - every charged line fits in the purchase record (MAX_LINES_PER_MODE).
    const invalidQuantity = () => new Response(
      JSON.stringify({ error: "Invalid quantity." }),
      { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
    const merged = new Map<string, ItemIn>();
    for (const item of items) {
      if (!item || typeof item !== "object" || !item.priceId || typeof item.priceId !== "string") throw new Error("Invalid price ID");
      // Quantities are never clamped silently: anything outside what the cart
      // can produce is rejected.
      const qty = item.quantity === undefined || item.quantity === null ? 1 : item.quantity;
      if (typeof qty !== "number" || !Number.isInteger(qty) || qty < 1 || qty > MAX_ONE_TIME_QTY) return invalidQuantity();
      const seen = merged.get(item.priceId);
      if (seen) seen.quantity = seen.quantity! + qty;
      else merged.set(item.priceId, { ...item, quantity: qty });
    }

    const oneTime: ItemIn[] = [];
    const subs: ItemIn[] = [];
    for (const item of merged.values()) {
      const price = await stripe.prices.retrieve(item.priceId);
      const claimed = item.mode === "subscription" ? "subscription" : "payment";
      const actual = price.type === "recurring" ? "subscription" : price.type === "one_time" ? "payment" : claimed;
      if (actual !== claimed) return invalidQuantity();
      item.mode = actual;
      // A plan (subscription) is always bought once.
      const maxQty = actual === "subscription" ? MAX_SUBSCRIPTION_QTY : MAX_ONE_TIME_QTY;
      if (item.quantity! > maxQty) return invalidQuantity();
      if (actual === "subscription") subs.push(item);
      else oneTime.push(item);
    }
    if (oneTime.length > MAX_LINES_PER_MODE || subs.length > MAX_LINES_PER_MODE) return invalidQuantity();

    // Public checkout may prefill an email, but it is not proof of ownership.
    // Never look up or attach an existing Stripe customer using request data.
    // Stripe collects fresh billing details for both one-time and subscription carts.

    // Validate origin against allowlist before injecting it into success/cancel URLs
    // (prevents open-redirect via spoofed Origin header).
    const origin = resolveAllowedOrigin(req.headers.get("origin")) ?? DEFAULT_ORIGIN;
    const urls: { url: string; mode: "payment" | "subscription" }[] = [];
    const baseKey = clientIdempotencyKey || (await makeIdemKey("checkout", { items: [...oneTime, ...subs], email, t: Math.floor(Date.now() / 60000) }));

    if (oneTime.length > 0) {
      const oneTimeKey = await makeIdemKey("ot", { version: "isolated-customer-v1", baseKey, email, items: oneTime });
      const feeLine = await buildProcessingFeeLine(stripe, oneTime);
      const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = oneTime.map((i) => ({ price: i.priceId, quantity: i.quantity! }));
      if (feeLine) lineItems.push(feeLine);
      const session = await stripe.checkout.sessions.create({
        customer_email: email,
        line_items: lineItems,
        mode: "payment",
        phone_number_collection: { enabled: true },
        payment_method_options: CARD_VERIFICATION,
        payment_intent_data: {
          receipt_email: ADMIN_EMAIL,
          metadata: {
            customer_email: email || "",
            customer_phone: phone || "",
            customer_name: name || "",
          },
        },
        success_url: `${origin}/payment-success?session_id={CHECKOUT_SESSION_ID}${email ? `&email=${encodeURIComponent(email)}` : ""}`,
        cancel_url: `${origin}/payment-failed?reason=canceled`,
        billing_address_collection: "required",

        metadata: {
          items: JSON.stringify(oneTime.slice(0, 10).map((i) => ({ name: (i.name || "").slice(0, 80), priceId: i.priceId, qty: i.quantity }))),
          idem_base: baseKey.slice(0, 40),
          service_location: (inPersonLocation || "munich").slice(0, 60),
          customer_phone: phone || "",
          customer_name: name || "",
        },
      }, { idempotencyKey: oneTimeKey });
      urls.push({ url: session.url!, mode: "payment" });
      log("one-time session created", { id: session.id, idem: oneTimeKey });
    }

    if (subs.length > 0) {
      const byMonths = new Map<number, ItemIn[]>();
      for (const s of subs) {
        const m = s.monthsCount || 1;
        const arr = byMonths.get(m) || [];
        arr.push(s);
        byMonths.set(m, arr);
      }
      for (const [months, group] of byMonths) {
        const cancelAt = Math.floor(Date.now() / 1000) + months * 30 * 24 * 3600;
        const first = group[0];
        const subKey = await makeIdemKey("sub", { version: "isolated-customer-v1", baseKey, email, months, group });
        const subFeeLine = await buildProcessingFeeLine(stripe, group, "month");
        const subLineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = group.map((i) => ({ price: i.priceId, quantity: i.quantity! }));
        if (subFeeLine) subLineItems.push(subFeeLine);
        const session = await stripe.checkout.sessions.create({
          customer_email: email,
          line_items: subLineItems,
          mode: "subscription",
          subscription_data: {
            // monthsCount lives in metadata; stripe-webhook reads it on
            // customer.subscription.created and schedules cancel_at via the
            // Subscription API (cancel_at is not accepted on checkout creation).
            metadata: {
              monthsCount: String(months),
              cancel_at: String(cancelAt),
              plan_name: first.name || "",
              category: first.category || "",
              pack_type: first.packType || "",
              duration: first.duration || "",
            },
          },
          phone_number_collection: { enabled: true },
          payment_method_options: CARD_VERIFICATION,
          success_url: `${origin}/payment-success?session_id={CHECKOUT_SESSION_ID}${email ? `&email=${encodeURIComponent(email)}` : ""}`,
          cancel_url: `${origin}/payment-failed?reason=canceled`,
          billing_address_collection: "required",

          metadata: {
            monthsCount: String(months),
            priceId: first.priceId,
            plan_name: first.name || "",
            category: first.category || "",
            pack_type: first.packType || "",
            duration: first.duration || "",
            idem_base: baseKey.slice(0, 40),
            service_location: "online",
            customer_phone: phone || "",
            customer_name: name || "",
          },
        }, { idempotencyKey: subKey });
        urls.push({ url: session.url!, mode: "subscription" });
        log("subscription session created", { id: session.id, months, idem: subKey });
      }
    }

    return new Response(JSON.stringify({ urls, url: urls[0]?.url, idempotencyKey: baseKey }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    log("ERROR", { msg });
    return new Response(JSON.stringify({ error: msg }), {
      headers: { ...getCorsHeaders(req.headers.get("origin")), "Content-Type": "application/json" },
      status: 500,
    });
  }
});
