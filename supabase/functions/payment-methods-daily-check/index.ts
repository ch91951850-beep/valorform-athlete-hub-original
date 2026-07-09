// payment-methods-daily-check
// Cron-driven (daily): queries Stripe LIVE default Payment Method
// Configuration. If Apple Pay, Google Pay, PayPal, or Link are not enabled
// it emails the admin via the existing transactional-email pipeline.
// Public (verify_jwt = false) so pg_cron can invoke it without a user token.
import { createClient } from "npm:@supabase/supabase-js@2.57.2";

const REQUIRED = ["card", "apple_pay", "google_pay", "paypal", "link"] as const;
const PRETTY: Record<string, string> = {
  card: "Card (Visa/Mastercard/Amex)",
  apple_pay: "Apple Pay",
  google_pay: "Google Pay",
  paypal: "PayPal",
  link: "Link",
};

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });

  // Auth: allow either (a) the shared cron secret (used by pg_cron), or
  // (b) an authenticated admin user (used by the "Run now" button in the admin UI).
  const expected = Deno.env.get("CRON_SECRET");
  const provided = req.headers.get("x-cron-secret");
  const hasCronSecret = !!expected && provided === expected;

  let isAdmin = false;
  const authHeader = req.headers.get("Authorization");
  if (!hasCronSecret && authHeader?.startsWith("Bearer ")) {
    try {
      const supaUrl = Deno.env.get("SUPABASE_URL")!;
      const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
      const authClient = createClient(supaUrl, anonKey, {
        global: { headers: { Authorization: authHeader } },
      });
      const token = authHeader.replace("Bearer ", "");
      const { data: claimsData } = await authClient.auth.getClaims(token);
      const uid = claimsData?.claims?.sub;
      if (uid) {
        const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
        const admin = createClient(supaUrl, serviceKey);
        const { data: roleRow } = await admin
          .from("user_roles")
          .select("role")
          .eq("user_id", uid)
          .eq("role", "admin")
          .maybeSingle();
        isAdmin = !!roleRow;
      }
    } catch (_e) {
      // fall through — will 401 below
    }
  }

  if (!hasCronSecret && !isAdmin) {
    return new Response(JSON.stringify({ error: "unauthorized" }), {
      status: 401, headers: { ...cors, "Content-Type": "application/json" },
    });
  }

  try {
    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    if (!stripeKey) throw new Error("STRIPE_SECRET_KEY not set");
    const mode = stripeKey.startsWith("sk_live_") ? "live" : "test";

    const pmcRes = await fetch(
      "https://api.stripe.com/v1/payment_method_configurations",
      { headers: { Authorization: `Bearer ${stripeKey}` } },
    );
    const pmcJson = await pmcRes.json();
    if (!pmcRes.ok) throw new Error(pmcJson.error?.message || `Stripe PMC ${pmcRes.status}`);
    const cfg = (pmcJson.data || []).find((c: { is_default?: boolean }) => c.is_default) || pmcJson.data?.[0];

    const all: { method: string; enabled: boolean; detail: string }[] = [];
    for (const m of REQUIRED) {
      const entry = cfg?.[m];
      const display = entry?.display_preference?.value || entry?.display_preference?.preference;
      const enabled = !!cfg && (display === "on" || display === "default" || (entry?.available === true && display !== "off"));
      all.push({
        method: PRETTY[m],
        enabled,
        detail: !cfg
          ? "No default Payment Method Configuration in Stripe."
          : enabled
            ? `Enabled (display: ${display || "default"})`
            : `Not enabled${display ? ` (display: ${display})` : ""}`,
      });
    }
    const disabled = all.filter(c => !c.enabled);

    const supaUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const admin = createClient(supaUrl, serviceKey);

    // Detect manual invocation (admin "Run now" button) via header.
    const source = req.headers.get("x-invocation-source") === "manual" ? "manual" : "daily-cron";

    // Build a methods map identical to the webhook snapshot shape.
    const methods: Record<string, "enabled" | "disabled"> = {};
    for (const c of all) {
      const key = (Object.keys(PRETTY) as (keyof typeof PRETTY)[]).find(k => PRETTY[k] === c.method)!;
      methods[key] = c.enabled ? "enabled" : "disabled";
    }

    let emailed = false;
    if (disabled.length > 0 && mode === "live") {
      const today = new Date().toISOString().slice(0, 10);
      await admin.functions.invoke("send-transactional-email", {
        body: {
          templateName: "payment-methods-alert",
          recipientEmail: "startupidea2026@gmail.com",
          idempotencyKey: `pm-alert-${today}-${disabled.map(d => d.method).join("_")}`,
          templateData: { mode, disabled, all, dashboardUrl: "https://valorform.com/admin" },
        },
      });
      emailed = true;
    }

    // Persist snapshot so the admin UI can show "last checked" and the
    // webhook diff has a stable baseline.
    await admin.from("stripe_pm_snapshots").insert({
      mode,
      snapshot: { configuration_id: cfg?.id || null, methods, all },
      source,
      diff: null,
      alert_sent: emailed,
    });

    return new Response(JSON.stringify({ ok: disabled.length === 0, mode, disabled, all, emailed, source }), {
      headers: { ...cors, "Content-Type": "application/json" },
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    return new Response(JSON.stringify({ error: msg }), { status: 500, headers: { ...cors, "Content-Type": "application/json" } });
  }
});
