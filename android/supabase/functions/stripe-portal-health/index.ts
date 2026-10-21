// stripe-portal-health: admin diagnostic. Checks that the Stripe Billing
// Portal is configured, subscription update flow is enabled, and that all
// 1/2/3-pack price IDs used by the app are in the allowed products list
// for subscription switching.
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0?target=denonext";
import { createClient } from "npm:@supabase/supabase-js@2.57.2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

// Subscription price IDs the app expects users to be able to switch between
// (3-month plans for all categories — used as the canonical switchable set).
const SWITCHABLE_PRICE_IDS = [
  // fitness 1/2/3-pack @ 3 months
  "price_1Tj0FJC9xg1C8LDYaF1S8N08", "price_1Tj0FKC9xg1C8LDYDzWOV4nf", "price_1Tj0FLC9xg1C8LDYwK8m7Gc2",
  // elite
  "price_1Tj0FMC9xg1C8LDY04FLpt17", "price_1Tj0FNC9xg1C8LDYhoYaHCUQ", "price_1Tj0FOC9xg1C8LDYRFJtsWZ1",
  // football
  "price_1Tj0FQC9xg1C8LDYB30RgKVI", "price_1Tj0FRC9xg1C8LDYyyrZqob9", "price_1Tj0FSC9xg1C8LDYPFhrfI1D",
  // premium
  "price_1Tj0FTC9xg1C8LDYg2O2fMse", "price_1Tj0FUC9xg1C8LDYXjLkY6Tw", "price_1Tj0FVC9xg1C8LDYSOHPHFVY",
];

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
    if (!userData?.user) return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: { ...cors, "Content-Type": "application/json" } });

    const adminClient = createClient(supaUrl, supaService, { auth: { persistSession: false } });
    const { data: roleRow } = await adminClient.from("user_roles").select("role").eq("user_id", userData.user.id).eq("role", "admin").maybeSingle();
    if (!roleRow) return new Response(JSON.stringify({ error: "Admin only" }), { status: 403, headers: { ...cors, "Content-Type": "application/json" } });

    const stripe = new Stripe(stripeKey, { apiVersion: "2025-08-27.basil" });

    const checks: { name: string; ok: boolean; detail: string }[] = [];

    // 1. Portal config
    let portalCfg: Stripe.BillingPortal.Configuration | null = null;
    try {
      const list = await stripe.billingPortal.configurations.list({ is_default: true, limit: 1 });
      portalCfg = list.data[0] || null;
    } catch (e) {
      checks.push({ name: "Portal configuration exists", ok: false, detail: e instanceof Error ? e.message : String(e) });
    }
    if (!portalCfg) {
      checks.push({ name: "Portal configuration exists", ok: false, detail: "No default portal configuration found. Open Stripe Dashboard → Settings → Billing → Customer Portal and click Save." });
    } else {
      checks.push({ name: "Portal configuration exists", ok: portalCfg.active, detail: portalCfg.active ? `Active (id: ${portalCfg.id})` : "Configuration exists but is not active." });

      const subUpdate = portalCfg.features?.subscription_update;
      const subUpdateEnabled = !!subUpdate?.enabled;
      checks.push({
        name: "Subscription update enabled",
        ok: subUpdateEnabled,
        detail: subUpdateEnabled ? `Proration: ${subUpdate?.proration_behavior || "default"}` : "Enable 'Customers can switch plans' in portal settings.",
      });

      const allowedProductIds = new Set((subUpdate?.products || []).map(p => p.product));
      // Look up products for each switchable price and verify they're in allowedProductIds
      const missing: string[] = [];
      for (const priceId of SWITCHABLE_PRICE_IDS) {
        try {
          const price = await stripe.prices.retrieve(priceId);
          const prodId = typeof price.product === "string" ? price.product : price.product.id;
          if (!allowedProductIds.has(prodId)) missing.push(`${priceId} (product ${prodId})`);
        } catch (e) {
          missing.push(`${priceId} (lookup failed: ${e instanceof Error ? e.message : String(e)})`);
        }
      }
      checks.push({
        name: "1/2/3-month switch products allowed",
        ok: missing.length === 0,
        detail: missing.length === 0
          ? `All ${SWITCHABLE_PRICE_IDS.length} switchable plans are configured for switching.`
          : `Missing from portal allowed products: ${missing.slice(0, 5).join("; ")}${missing.length > 5 ? ` (+${missing.length - 5} more)` : ""}`,
      });

      const pmUpdate = portalCfg.features?.payment_method_update?.enabled;
      checks.push({ name: "Payment method update enabled", ok: !!pmUpdate, detail: pmUpdate ? "OK" : "Enable in portal settings." });

      const cancel = portalCfg.features?.subscription_cancel?.enabled;
      checks.push({ name: "Subscription cancellation enabled", ok: !!cancel, detail: cancel ? "OK" : "Enable in portal settings." });

      const invoiceHistory = portalCfg.features?.invoice_history?.enabled;
      checks.push({ name: "Invoice history enabled", ok: !!invoiceHistory, detail: invoiceHistory ? "OK" : "Enable so customers can download past invoices." });
    }

    const allOk = checks.every(c => c.ok);
    return new Response(JSON.stringify({ ok: allOk, checks, switchablePriceCount: SWITCHABLE_PRICE_IDS.length }), {
      status: 200, headers: { ...cors, "Content-Type": "application/json" },
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    return new Response(JSON.stringify({ error: msg }), { status: 500, headers: { ...cors, "Content-Type": "application/json" } });
  }
});
