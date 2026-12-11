// plan-switch-smoke-test
// Admin-only automated smoke test that verifies switching between the 1-, 2-
// and 3-month packs preserves billing history and applies at next renewal.
//
// For each target switch, it:
//   1. Records the subscription's current item, price, and started_at.
//   2. Calls Stripe `subscriptions.update` with:
//        - the new price
//        - proration_behavior: 'none'
//        - billing_cycle_anchor: 'unchanged'
//      (this is exactly how the customer-portal "Switch plan" flow is
//       configured in the Stripe Dashboard portal config).
//   3. Re-reads the subscription and asserts:
//        - subscription.id is unchanged          → billing history kept
//        - started_at is unchanged               → no new subscription created
//        - latest_invoice did NOT change         → no immediate proration
//        - current_period_end is unchanged       → effective at next renewal
//   4. Restores the original price so the test is non-destructive.
//   5. Writes the outcome to public.plan_switch_smoke_log.
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0?target=denonext";
import { createClient } from "npm:@supabase/supabase-js@2.57.2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

// Switch sequence: 1-Pack → 2-Pack → 3-Pack → 1-Pack (returns to origin)
// 3-month recurring price IDs from src/lib/stripePrices.ts (fitness category).
const SWITCH_SEQUENCE_FITNESS = [
  { label: "1-Pack 3mo", priceId: "price_1Tj0FJC9xg1C8LDYaF1S8N08" },
  { label: "2-Pack 3mo", priceId: "price_1Tj0FKC9xg1C8LDYDzWOV4nf" },
  { label: "3-Pack 3mo", priceId: "price_1Tj0FLC9xg1C8LDYwK8m7Gc2" },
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
    if (!userData?.user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: { ...cors, "Content-Type": "application/json" } });
    }
    const admin = createClient(supaUrl, supaService, { auth: { persistSession: false } });
    const { data: roleRow } = await admin
      .from("user_roles").select("role")
      .eq("user_id", userData.user.id).eq("role", "admin").maybeSingle();
    if (!roleRow) {
      return new Response(JSON.stringify({ error: "Admin only" }), { status: 403, headers: { ...cors, "Content-Type": "application/json" } });
    }

    const body = (await req.json().catch(() => ({}))) as { subscriptionId?: string };
    const stripe = new Stripe(stripeKey, { apiVersion: "2025-08-27.basil" });

    // The test may only touch a subscription owned by the signed-in admin's own
    // Stripe customer (matched by the verified account email). A subscription ID
    // from the request is accepted only if it belongs to that customer, so a
    // real client's billing can never be changed through this endpoint.
    const adminEmail = userData.user.email?.toLowerCase();
    if (!adminEmail) {
      return new Response(JSON.stringify({ error: "Admin account has no email" }), { status: 403, headers: { ...cors, "Content-Type": "application/json" } });
    }
    const ownCustomers = await stripe.customers.list({ email: adminEmail, limit: 20 });
    const ownCustomerIds = new Set(ownCustomers.data.map((c) => c.id));

    let sub: Stripe.Subscription | null = null;
    if (body.subscriptionId !== undefined) {
      if (typeof body.subscriptionId !== "string" || !/^sub_[A-Za-z0-9]{6,64}$/.test(body.subscriptionId)) {
        return new Response(JSON.stringify({ error: "Invalid subscriptionId" }), { status: 400, headers: { ...cors, "Content-Type": "application/json" } });
      }
      const candidate = await stripe.subscriptions.retrieve(body.subscriptionId);
      const candidateCustomer = typeof candidate.customer === "string" ? candidate.customer : candidate.customer.id;
      if (!ownCustomerIds.has(candidateCustomer)) {
        return new Response(JSON.stringify({ error: "This subscription does not belong to your own test account." }), { status: 403, headers: { ...cors, "Content-Type": "application/json" } });
      }
      sub = candidate;
    } else {
      for (const customerId of ownCustomerIds) {
        const list = await stripe.subscriptions.list({ customer: customerId, status: "active", limit: 1 });
        if (list.data[0]) { sub = list.data[0]; break; }
      }
    }
    if (!sub) {
      return new Response(JSON.stringify({
        ok: false,
        error: "No active subscription found on your own account to test against. Buy a test plan with your admin email first.",
      }), { status: 200, headers: { ...cors, "Content-Type": "application/json" } });
    }

    const item = sub.items.data[0];
    const originalPrice = item.price.id;
    const originalStart = sub.start_date;
    const originalPeriodEnd = sub.current_period_end;
    const originalInvoice = typeof sub.latest_invoice === "string" ? sub.latest_invoice : sub.latest_invoice?.id ?? null;

    const steps: Array<{
      label: string; priceId: string; subscriptionId: string;
      historyPreserved: boolean; appliesAtPeriodEnd: boolean;
      newInvoiceCreated: boolean; ok: boolean; detail: string;
    }> = [];

    // Filter out the original from the sequence to avoid no-op
    const targets = SWITCH_SEQUENCE_FITNESS.filter(t => t.priceId !== originalPrice);

    for (const t of targets) {
      try {
        const updated = await stripe.subscriptions.update(sub.id, {
          items: [{ id: item.id, price: t.priceId }],
          proration_behavior: "none",
          billing_cycle_anchor: "unchanged",
        });

        const updInvoice = typeof updated.latest_invoice === "string" ? updated.latest_invoice : updated.latest_invoice?.id ?? null;
        const historyPreserved = updated.id === sub.id && updated.start_date === originalStart;
        const appliesAtPeriodEnd = updated.current_period_end === originalPeriodEnd;
        const newInvoiceCreated = updInvoice !== originalInvoice;
        const ok = historyPreserved && appliesAtPeriodEnd && !newInvoiceCreated;

        steps.push({
          label: t.label, priceId: t.priceId, subscriptionId: updated.id,
          historyPreserved, appliesAtPeriodEnd, newInvoiceCreated, ok,
          detail: ok
            ? "Switched without creating a new invoice; takes effect at next renewal."
            : `historyPreserved=${historyPreserved} appliesAtPeriodEnd=${appliesAtPeriodEnd} newInvoiceCreated=${newInvoiceCreated}`,
        });

        await admin.from("plan_switch_smoke_log").insert({
          admin_user_id: userData.user.id,
          stripe_subscription_id: sub.id,
          from_price_id: originalPrice,
          to_price_id: t.priceId,
          history_preserved: historyPreserved,
          applies_at_period_end: appliesAtPeriodEnd,
          result: ok ? "success" : "fail",
          notes: ok ? null : `newInvoiceCreated=${newInvoiceCreated}`,
        });
      } catch (e) {
        const msg = e instanceof Error ? e.message : String(e);
        steps.push({
          label: t.label, priceId: t.priceId, subscriptionId: sub.id,
          historyPreserved: false, appliesAtPeriodEnd: false, newInvoiceCreated: false, ok: false, detail: msg,
        });
        await admin.from("plan_switch_smoke_log").insert({
          admin_user_id: userData.user.id,
          stripe_subscription_id: sub.id,
          from_price_id: originalPrice,
          to_price_id: t.priceId,
          history_preserved: false,
          applies_at_period_end: false,
          result: "error",
          notes: msg.slice(0, 500),
        });
      }
    }

    // Restore original price (non-destructive test).
    let restored = false;
    try {
      const restoredSub = await stripe.subscriptions.update(sub.id, {
        items: [{ id: item.id, price: originalPrice }],
        proration_behavior: "none",
        billing_cycle_anchor: "unchanged",
      });
      restored = restoredSub.id === sub.id;
    } catch (e) {
      console.error("[plan-switch-smoke-test] restore failed", e);
    }

    const allOk = steps.length > 0 && steps.every(s => s.ok);

    // Email the admin whenever any step failed so we hear about regressions immediately.
    if (!allOk) {
      try {
        await admin.functions.invoke("send-transactional-email", {
          body: {
            templateName: "plan-switch-failure-alert",
            recipientEmail: "failed@valorform.com",
            idempotencyKey: `plan-switch-fail-${sub.id}-${Date.now()}`,
            templateData: {
              subscriptionId: sub.id,
              originalPriceId: originalPrice,
              restored,
              steps,
              dashboardUrl: "https://valorform.com/admin",
            },
          },
        });
      } catch (e) {
        console.error("[plan-switch-smoke-test] alert email failed", e);
      }
    }

    return new Response(JSON.stringify({
      ok: allOk,
      subscriptionId: sub.id,
      originalPriceId: originalPrice,
      restored,
      steps,
    }), { status: 200, headers: { ...cors, "Content-Type": "application/json" } });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    return new Response(JSON.stringify({ error: msg }), { status: 500, headers: { ...cors, "Content-Type": "application/json" } });
  }
});
