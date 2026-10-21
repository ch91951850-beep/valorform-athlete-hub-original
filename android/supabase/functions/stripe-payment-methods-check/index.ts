// stripe-payment-methods-check
// Admin diagnostic: queries Stripe LIVE account for which payment methods
// (Apple Pay, Google Pay, PayPal, Link, Card) are enabled on the default
// Payment Method Configuration, plus the account-level capability statuses.
// Shown on the Billing page so the merchant can confirm clients can pay.
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0?target=denonext";
import { createClient } from "npm:@supabase/supabase-js@2.57.2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

type Check = { method: string; enabled: boolean; detail: string };

const PRETTY: Record<string, string> = {
  apple_pay: "Apple Pay",
  google_pay: "Google Pay",
  paypal: "PayPal",
  link: "Link",
  card: "Card (Visa/Mastercard/Amex)",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: { ...cors, "Content-Type": "application/json" } });
    }
    const supaUrl = Deno.env.get("SUPABASE_URL")!;
    const supaAnon = Deno.env.get("SUPABASE_ANON_KEY")!;
    const supaService = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    if (!stripeKey) throw new Error("STRIPE_SECRET_KEY not set");

    const userClient = createClient(supaUrl, supaAnon, { global: { headers: { Authorization: authHeader } } });
    const { data: userData } = await userClient.auth.getUser();
    if (!userData?.user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: { ...cors, "Content-Type": "application/json" } });
    }

    const adminClient = createClient(supaUrl, supaService, { auth: { persistSession: false } });
    const { data: roleRow } = await adminClient
      .from("user_roles").select("role")
      .eq("user_id", userData.user.id).eq("role", "admin").maybeSingle();
    if (!roleRow) {
      return new Response(JSON.stringify({ error: "Admin only" }), { status: 403, headers: { ...cors, "Content-Type": "application/json" } });
    }

    const stripe = new Stripe(stripeKey, { apiVersion: "2025-08-27.basil" });
    const mode = stripeKey.startsWith("sk_live_") ? "live" : "test";

    // Pull the default Payment Method Configuration via raw fetch (SDK type
    // surface lags behind for some methods).
    const pmcRes = await fetch(
      "https://api.stripe.com/v1/payment_method_configurations",
      { headers: { Authorization: `Bearer ${stripeKey}` } },
    );
    const pmcJson = await pmcRes.json();
    if (!pmcRes.ok) throw new Error(pmcJson.error?.message || `Stripe PMC ${pmcRes.status}`);
    const cfg = (pmcJson.data || []).find((c: { is_default?: boolean }) => c.is_default) || pmcJson.data?.[0];

    const checks: Check[] = [];
    const target = ["card", "apple_pay", "google_pay", "paypal", "link"];

    if (!cfg) {
      for (const m of target) {
        checks.push({ method: PRETTY[m], enabled: false, detail: "No default Payment Method Configuration found in Stripe." });
      }
    } else {
      for (const m of target) {
        const entry = cfg[m];
        const display = entry?.display_preference?.value || entry?.display_preference?.preference;
        // Treat "on" / "default" as enabled. Missing or "off" = disabled.
        const enabled = display === "on" || display === "default" || (entry?.available === true && display !== "off");
        checks.push({
          method: PRETTY[m],
          enabled,
          detail: enabled
            ? `Enabled (display: ${display || "default"})`
            : `Not enabled${display ? ` (display: ${display})` : ""} — turn it on in Stripe Dashboard → Settings → Payment methods.`,
        });
      }
    }

    // Capabilities at the account level (some methods require account approval too)
    let account: Stripe.Account | null = null;
    try { account = await stripe.accounts.retrieve(); } catch { /* ignore */ }
    const caps = (account?.capabilities ?? {}) as Record<string, string>;
    const accountCaps = {
      country: account?.country || null,
      card_payments: caps.card_payments || "missing",
      paypal_payments: caps.paypal_payments || "missing",
      link_payments: caps.link_payments || "missing",
    };

    const allOk = checks.every(c => c.enabled);
    return new Response(JSON.stringify({
      ok: allOk,
      mode,
      configurationId: cfg?.id || null,
      checks,
      accountCaps,
    }), { status: 200, headers: { ...cors, "Content-Type": "application/json" } });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    return new Response(JSON.stringify({ error: msg }), { status: 500, headers: { ...cors, "Content-Type": "application/json" } });
  }
});
