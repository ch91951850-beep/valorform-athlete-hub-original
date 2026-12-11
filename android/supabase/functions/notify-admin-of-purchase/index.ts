// Public fallback that sends the admin a confirmation email after a Stripe
// checkout succeeds. Verifies the session is paid via Stripe so it can't be
// spoofed, and is idempotent per session so duplicate calls never re-send.
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0?target=denonext";
import { createClient } from "npm:@supabase/supabase-js@2.57.2";

const ALLOWED_ORIGINS = [
  "https://xlsfqlezabkohyqoutac.lovableproject.com",
  "https://valorform-athlete-hub.lovable.app",
  "https://valorform.com",
  "https://www.valorform.com",
  "http://localhost:5173",
  "http://localhost:3000",
];

const cors = (origin: string | null) => {
  const ok = origin && (ALLOWED_ORIGINS.includes(origin)
    || origin.endsWith(".lovableproject.com")
    || origin.endsWith(".lovable.app"));
  return {
    "Access-Control-Allow-Origin": ok ? origin : ALLOWED_ORIGINS[0],
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
  };
};

const log = (s: string, d?: unknown) =>
  console.log(`[NOTIFY-ADMIN-PURCHASE] ${s}${d ? ` ${JSON.stringify(d)}` : ""}`);

serve(async (req) => {
  const corsHeaders = cors(req.headers.get("origin"));
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { sessionId, source } = await req.json() as { sessionId?: string; source?: string };
    if (!sessionId || typeof sessionId !== "string" || !sessionId.startsWith("cs_")) {
      return new Response(JSON.stringify({ error: "Invalid sessionId" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY")!, {
      apiVersion: "2025-08-27.basil",
    });
    const supaUrl = Deno.env.get("SUPABASE_URL")!;
    const supaService = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const admin = createClient(supaUrl, supaService, { auth: { persistSession: false } });

    // Idempotency: dedupe per session via processed_webhooks (unique event_id).
    const idemEventId = `admin-notify-${sessionId}`;
    const { error: dupErr } = await admin
      .from("processed_webhooks")
      .insert({ event_id: idemEventId, event_type: "admin_notify" });
    if (dupErr) {
      if (dupErr.code === "23505") {
        log("duplicate, skipping", { sessionId });
        return new Response(JSON.stringify({ ok: true, duplicate: true }), {
          status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      log("idempotency insert failed (continuing)", { err: dupErr.message });
    }

    // Verify with Stripe that the session is paid.
    const session = await stripe.checkout.sessions.retrieve(sessionId, {
      expand: ["line_items", "customer_details"],
    });
    if (session.payment_status !== "paid" && session.status !== "complete") {
      return new Response(JSON.stringify({ ok: false, reason: "not_paid", status: session.payment_status }), {
        status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const cd = session.customer_details;
    const md = session.metadata ?? {};
    const lineItems = session.line_items?.data ?? [];
    const items = lineItems
      .filter(li => !/processing fee/i.test(li.description ?? ""))
      .map(li => ({
        name: li.description || "Item",
        price: ((li.amount_total ?? 0) / 100).toFixed(2) + " " + (session.currency ?? "eur").toUpperCase(),
        quantity: li.quantity ?? 1,
      }));
    const total = ((session.amount_total ?? 0) / 100).toFixed(2) + " " + (session.currency ?? "eur").toUpperCase();

    // Try to enrich with displayId from purchases (created by webhook if it ran).
    let displayId: string | undefined;
    let purchaseOwnerId: string | null = null;
    let purchaseOwnerEmail: string | null = null;
    try {
      const { data: pr } = await admin.from("purchases")
        .select("display_id, user_id, user_email").eq("stripe_session_id", sessionId).maybeSingle();
      const row = pr as { display_id?: string; user_id?: string | null; user_email?: string | null } | null;
      displayId = row?.display_id;
      purchaseOwnerId = row?.user_id ?? null;
      purchaseOwnerEmail = row?.user_email?.toLowerCase() ?? null;
    } catch { /* ignore */ }

    // Purchase details go back to the browser only when the caller is signed in
    // as the buyer. Everyone else just learns whether the emails went out.
    let callerOwnsPurchase = false;
    try {
      const authHeader = req.headers.get("Authorization");
      if (authHeader?.startsWith("Bearer ")) {
        const userClient = createClient(supaUrl, Deno.env.get("SUPABASE_ANON_KEY")!, {
          global: { headers: { Authorization: authHeader } }, auth: { persistSession: false },
        });
        const { data: caller } = await userClient.auth.getUser();
        const u = caller?.user;
        if (u && ((purchaseOwnerId && u.id === purchaseOwnerId)
          || (purchaseOwnerEmail && u.email && u.email.toLowerCase() === purchaseOwnerEmail))) {
          callerOwnsPurchase = true;
        }
      }
    } catch { /* treated as not the owner */ }

    const customerEmail = cd?.email || md.customer_email || "";
    const customerName = cd?.name || md.customer_name || "";
    const customerPhone = cd?.phone || md.customer_phone || "";
    const selfTestRunId = md.self_test_run_id || null;
    const orderDate = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
    const billingMode = session.mode === "subscription" ? "subscription" : "payment";
    const currency = (session.currency ?? "eur").toUpperCase();

    const sendEmail = async (payload: Record<string, unknown>) => {
      const r = await fetch(`${supaUrl}/functions/v1/send-transactional-email`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${supaService}`,
          "apikey": supaService,
        },
        body: JSON.stringify(payload),
      });
      const t = await r.text();
      return { ok: r.ok, status: r.status, body: t.slice(0, 500) };
    };

    const adminPayload = {
      templateName: "purchase-receipt-admin",
      recipientEmail: "receipt@valorform.com",
      idempotencyKey: `admin-notify-${sessionId}`,
      templateData: {
        customerEmail: customerEmail || "(unknown)",
        customerName, customerPhone,
        items, total, currency, billingMode,
        stripeSessionId: sessionId,
        serviceLocation: md.service_location || null,
        displayId, orderDate,
      },
    };

    const adminResp = await sendEmail(adminPayload);
    log("admin email dispatched", adminResp);

    // Also send the client receipt (idempotent per session via send fn dedupe).
    let clientResp: { ok: boolean; status: number; body: string } | null = null;
    if (customerEmail) {
      clientResp = await sendEmail({
        templateName: "purchase-receipt-client",
        recipientEmail: customerEmail,
        idempotencyKey: `client-receipt-${sessionId}`,
        templateData: {
          customerName, items, total, currency, billingMode,
          serviceLocation: md.service_location || null,
          displayId, orderDate,
        },
      });
      log("client email dispatched", clientResp);
    }

    const confirmationSentAt = new Date().toISOString();

    // Audit + failure alert
    const overallOk = adminResp.ok && (clientResp === null || clientResp.ok);
    await admin.from("purchase_audit_log").insert({
      stripe_session_id: sessionId,
      stage: "confirmation_emails",
      status: overallOk ? "ok" : "failed",
      message: overallOk ? "Confirmation emails dispatched" : "One or more confirmation emails failed",
      context: {
        displayId, customerEmail, customerName, customerPhone,
        admin: adminResp, client: clientResp,
      },
    });

    if (!overallOk) {
      // In-app + email alert so the operator is notified about the failure.
      try {
        await admin.from("email_failure_alerts").insert({
          message_id: `confirm-fail-${sessionId}`,
          template_name: "purchase-receipt",
          recipient_email: customerEmail || "failed@valorform.com",
          status: "failed",
          error_message: `admin ok=${adminResp.ok} status=${adminResp.status}; client ok=${clientResp?.ok ?? "n/a"} status=${clientResp?.status ?? "n/a"}`,
        });
      } catch (e) { log("alert insert failed", { e: String(e) }); }

      // Best-effort: email the operator about the failure.
      try {
        await sendEmail({
          templateName: "email-delivery-alert",
          recipientEmail: "failed@valorform.com",
          idempotencyKey: `confirm-fail-${sessionId}`,
          templateData: {
            failedTemplate: "purchase-receipt",
            recipient: customerEmail || "(no email)",
            errorMessage: `admin status=${adminResp.status}; client status=${clientResp?.status ?? "n/a"}`,
            occurredAt: confirmationSentAt,
            sessionId,
            displayId: displayId ?? "(none)",
          },
        });
      } catch (e) { log("alert email failed", { e: String(e) }); }
    }

    if (selfTestRunId && source === "payment_success") {
      await admin.from("purchase_audit_log").insert({
        stripe_session_id: sessionId,
        self_test_run_id: selfTestRunId,
        stage: "self_test_confirmation_card_shown",
        status: "ok",
        message: "PaymentSuccess confirmation status displayed",
        context: { displayId, confirmationSentAt, overallOk },
      });
    }

    return new Response(JSON.stringify({
      ok: overallOk,
      displayId: callerOwnsPurchase ? displayId : undefined,
      confirmationSentAt,
    }), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    log("ERROR", { msg });
    return new Response(JSON.stringify({ error: msg }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
