// create-payment: handles one-time + subscription checkout sessions.
// Subscriptions auto-cancel after `monthsCount` months via subscription_data.cancel_at.
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0?target=denonext";

const ALLOWED_ORIGINS = [
  "https://xlsfqlezabkohyqoutac.lovableproject.com",
  "https://valorform-athlete-hub.lovable.app",
  "https://valorform.com",
  "https://www.valorform.com",
  "http://localhost:5173",
  "http://localhost:3000",
];

const getCorsHeaders = (origin: string | null) => {
  const ok =
    origin &&
    (ALLOWED_ORIGINS.includes(origin) ||
      origin.endsWith(".lovableproject.com") ||
      origin.endsWith(".lovable.app"));
  return {
    "Access-Control-Allow-Origin": ok ? origin : ALLOWED_ORIGINS[0],
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
  };
};

const maskEmail = (e: string) => (e?.includes("@") ? e.replace(/(.{2})(.*)(@.*)/, "$1***$3") : "[invalid]");
const log = (s: string, d?: unknown) => console.log(`[CREATE-PAYMENT] ${s}${d ? ` ${JSON.stringify(d)}` : ""}`);
const emailRegex = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;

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

serve(async (req) => {
  const corsHeaders = getCorsHeaders(req.headers.get("origin"));
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    if (!stripeKey) throw new Error("STRIPE_SECRET_KEY is not set");
    const stripe = new Stripe(stripeKey, { apiVersion: "2025-08-27.basil" });

    const { items, customerEmail } = (await req.json()) as { items: ItemIn[]; customerEmail?: string };
    if (!items?.length || items.length > 50) throw new Error("Invalid items");

    let email: string | undefined;
    if (customerEmail) {
      if (typeof customerEmail !== "string" || customerEmail.length > 254 || !emailRegex.test(customerEmail)) {
        throw new Error("Invalid email format");
      }
      email = customerEmail.trim().toLowerCase();
      log("email", { masked: maskEmail(email) });
    }

    // Validate & split by mode
    const oneTime: ItemIn[] = [];
    const subs: ItemIn[] = [];
    for (const item of items) {
      if (!item.priceId || typeof item.priceId !== "string") throw new Error("Invalid price ID");
      item.quantity = Math.min(Math.max(1, Number(item.quantity) || 1), 100);
      const mode = item.mode || "payment";
      if (mode === "subscription") subs.push(item);
      else oneTime.push(item);
    }

    // Reuse existing customer if any
    let customerId: string | undefined;
    if (email) {
      const customers = await stripe.customers.list({ email, limit: 1 });
      if (customers.data.length > 0) customerId = customers.data[0].id;
    }

    const origin = req.headers.get("origin") || ALLOWED_ORIGINS[0];
    const urls: { url: string; mode: "payment" | "subscription" }[] = [];

    if (oneTime.length > 0) {
      const session = await stripe.checkout.sessions.create({
        customer: customerId,
        customer_email: customerId ? undefined : email,
        line_items: oneTime.map((i) => ({ price: i.priceId, quantity: i.quantity! })),
        mode: "payment",
        success_url: `${origin}/payment-success?session_id={CHECKOUT_SESSION_ID}${email ? `&email=${encodeURIComponent(email)}` : ""}`,
        cancel_url: `${origin}/payment-failed?reason=canceled`,
        billing_address_collection: "required",
        payment_method_types: ["card", "link"],
        metadata: {
          items: JSON.stringify(oneTime.slice(0, 10).map((i) => ({ name: (i.name || "").slice(0, 80), priceId: i.priceId, qty: i.quantity }))),
        },
      });
      urls.push({ url: session.url!, mode: "payment" });
      log("one-time session created", { id: session.id });
    }

    // Group subscriptions by monthsCount so each session has a single cancel_at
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
        const session = await stripe.checkout.sessions.create({
          customer: customerId,
          customer_email: customerId ? undefined : email,
          line_items: group.map((i) => ({ price: i.priceId, quantity: i.quantity! })),
          mode: "subscription",
          subscription_data: {
            cancel_at: cancelAt,
            metadata: {
              monthsCount: String(months),
              plan_name: first.name || "",
              category: first.category || "",
              pack_type: first.packType || "",
              duration: first.duration || "",
            },
          },
          success_url: `${origin}/payment-success?session_id={CHECKOUT_SESSION_ID}${email ? `&email=${encodeURIComponent(email)}` : ""}`,
          cancel_url: `${origin}/payment-failed?reason=canceled`,
          billing_address_collection: "required",
          payment_method_types: ["card", "link"],
          metadata: {
            monthsCount: String(months),
            priceId: first.priceId,
            plan_name: first.name || "",
            category: first.category || "",
            pack_type: first.packType || "",
            duration: first.duration || "",
          },
        });
        urls.push({ url: session.url!, mode: "subscription" });
        log("subscription session created", { id: session.id, months });
      }
    }

    return new Response(JSON.stringify({ urls, url: urls[0]?.url }), {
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
