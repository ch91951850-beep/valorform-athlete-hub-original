// Stripe webhook: entitlements, payment failures, expiration reminders,
// refunds, and subscription cancellations. Branded confirmation email
// triggered server-side so it works even if the user closes the success tab.
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { checkPaidSession, isLiveStripeKey } from "../_shared/paid-session.ts";
import { confirmPaidBooking } from "../_shared/booking-email.ts";
import Stripe from "https://esm.sh/stripe@18.5.0?target=denonext";
import { createClient } from "npm:@supabase/supabase-js@2.57.2";


const ADMIN_EMAIL = "failed@valorform.com";
const escHtml = (t: string) => t.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");

const log = (step: string, details?: unknown) => {
  const d = details ? ` ${JSON.stringify(details)}` : "";
  console.log(`[STRIPE-WEBHOOK] ${step}${d}`);
};

// Append a step row to purchase_audit_log so admins can trace receipt flow.
async function logAudit(
  supabase: ReturnType<typeof createClient>,
  args: { stage: string; status: "success" | "error" | "skip"; message?: string; purchaseId?: string | null; sessionId?: string | null; eventId?: string | null; selfTestRunId?: string | null; idempotencyKey?: string | null; context?: Record<string, unknown> | null },
) {
  try {
    await supabase.from("purchase_audit_log").insert({
      purchase_id: args.purchaseId || null,
      stripe_session_id: args.sessionId || null,
      stripe_event_id: args.eventId || null,
      stage: args.stage,
      status: args.status,
      message: args.message ? args.message.slice(0, 2000) : null,
      self_test_run_id: args.selfTestRunId || null,
      idempotency_key: args.idempotencyKey || null,
      context: args.context || null,
    });
  } catch (e) {
    log("logAudit failed", { err: String(e) });
  }
}

// Allow the admin replay function (or a future internal trigger) to invoke
// this handler with an already-verified Stripe event. Requires
// `x-internal-replay-secret` matching STRIPE_WEBHOOK_SECRET and a JSON
// body of { event: <stripe event object>, force?: boolean }.
async function tryInternalReplay(req: Request, stripe: Stripe, supabase: ReturnType<typeof createClient>) {
  const replayHeader = req.headers.get("x-internal-replay-secret");
  if (!replayHeader) return null;
  if (replayHeader !== Deno.env.get("STRIPE_WEBHOOK_SECRET")) {
    return new Response("Unauthorized replay", { status: 401 });
  }
  const body = await req.json().catch(() => null) as { event?: Stripe.Event; force?: boolean } | null;
  if (!body?.event) return new Response("Missing event", { status: 400 });
  return await dispatch(stripe, supabase, body.event, body.force === true);
}

serve(async (req) => {
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });

  const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
  const webhookSecret = Deno.env.get("STRIPE_WEBHOOK_SECRET");
  if (!stripeKey || !webhookSecret) {
    log("Missing secrets", { hasKey: !!stripeKey, hasSecret: !!webhookSecret });
    return new Response("Misconfigured", { status: 500 });
  }

  const stripe = new Stripe(stripeKey, { apiVersion: "2025-08-27.basil" });
  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    { auth: { persistSession: false } }
  );

  // Internal replay path (admin tool) — bypasses signature requirement.
  const replayResult = await tryInternalReplay(req.clone(), stripe, supabase);
  if (replayResult) return replayResult;

  const sig = req.headers.get("stripe-signature");
  if (!sig) return new Response("Missing signature", { status: 400 });

  const body = await req.text();
  let event: Stripe.Event;
  try {
    event = await stripe.webhooks.constructEventAsync(body, sig, webhookSecret);
  } catch (err) {
    const msg = String(err);
    log("Signature verification failed", { error: msg });
    // Persist to email_failure_alerts so it appears in the admin dashboard.
    try {
      await supabase.from("email_failure_alerts").insert({
        kind: "stripe_webhook_signature_failure",
        recipient: "stripe-webhook",
        error_message: msg.slice(0, 1000),
        metadata: { mode: stripeKey.startsWith("sk_live_") ? "live" : "test", hint: "STRIPE_WEBHOOK_SECRET likely does not match Stripe endpoint mode" },
      });
    } catch (_) { /* table may not exist on first run */ }
    return new Response("Invalid signature", { status: 400 });
  }

  return await dispatch(stripe, supabase, event, false);
});

async function dispatch(
  stripe: Stripe,
  supabase: ReturnType<typeof createClient>,
  event: Stripe.Event,
  force: boolean,
): Promise<Response> {
  // Idempotency
  const { error: dupErr } = await supabase
    .from("processed_webhooks")
    .insert({ event_id: event.id, event_type: event.type });
  if (dupErr) {
    if (dupErr.code === "23505") {
      if (!force) {
        log("Duplicate event ignored", { id: event.id });
        return new Response(JSON.stringify({ received: true, duplicate: true }), { status: 200 });
      }
      log("Duplicate event — forced replay", { id: event.id });
    } else {
      log("Idempotency insert failed", { err: dupErr.message });
    }
  }

  // Capture session id when present so audit rows link to a purchase
  const sessionIdFromEvent = (() => {
    const obj = (event.data?.object as { id?: string; object?: string } | undefined);
    return obj?.object === "checkout.session" ? (obj?.id ?? null) : null;
  })();
  const selfTestRunIdFromEvent = (() => {
    const obj = event.data?.object as { object?: string; metadata?: Record<string, string> } | undefined;
    return obj?.object === "checkout.session" ? (obj.metadata?.self_test_run_id || null) : null;
  })();
  await logAudit(supabase, {
    stage: "webhook_received", status: "success",
    eventId: event.id, sessionId: sessionIdFromEvent,
    selfTestRunId: selfTestRunIdFromEvent,
    message: event.type,
  });

  try {
    switch (event.type) {
      case "checkout.session.completed":
      // Delayed payment methods (bank debits) report the money later.
      case "checkout.session.async_payment_succeeded":
        await handleCheckoutCompleted(stripe, supabase, event.data.object as Stripe.Checkout.Session, event.id);
        break;
      case "invoice.payment_succeeded":
        await handleInvoiceSucceeded(supabase, event.data.object as Stripe.Invoice);
        break;
      case "invoice.payment_failed":
        await handleInvoiceFailed(supabase, event.data.object as Stripe.Invoice, event.id);
        break;
      case "customer.subscription.deleted":
        await handleSubscriptionDeleted(supabase, event.data.object as Stripe.Subscription);
        break;
      case "charge.refunded":
        await handleRefund(stripe, supabase, event.data.object as Stripe.Charge);
        break;
      case "payment_method_configuration.updated":
      case "payment_method_configuration.created":
        await handlePMCUpdated(stripe, supabase, event.data.object as Record<string, unknown>);
        break;
      default:
        log("Unhandled event type", { type: event.type });
    }
  } catch (err) {
    const msg = err instanceof Error ? `${err.message}\n${err.stack || ""}` : String(err);
    log("Handler error", { type: event.type, err: msg });
    await recordWebhookFailure(supabase, {
      stage: "handler",
      eventId: event.id,
      eventType: event.type,
      message: msg,
      context: { mode: (Deno.env.get("STRIPE_SECRET_KEY") || "").startsWith("sk_live_") ? "live" : "test" },
    });
    return new Response("Handler failed", { status: 500 });
  }

  return new Response(JSON.stringify({ received: true, type: event.type, id: event.id }), {
    headers: { "Content-Type": "application/json" },
    status: 200,
  });
}

// Structured failure logging + throttled admin alert (max 3 alerts per stage per 10 min).
async function recordWebhookFailure(
  supabase: ReturnType<typeof createClient>,
  args: { stage: string; eventId?: string | null; eventType?: string | null; message: string; context?: Record<string, unknown> | null },
) {
  try {
    const { data } = await supabase
      .from("webhook_failures")
      .insert({
        source: "stripe-webhook",
        event_id: args.eventId || null,
        event_type: args.eventType || null,
        stage: args.stage,
        error_message: args.message.slice(0, 4000),
        context: args.context || null,
      })
      .select("id")
      .single();

    const tenMinAgo = new Date(Date.now() - 10 * 60 * 1000).toISOString();
    const { count } = await supabase
      .from("webhook_failures")
      .select("id", { count: "exact", head: true })
      .eq("stage", args.stage)
      .eq("alert_sent", true)
      .gte("created_at", tenMinAgo);

    if ((count || 0) < 3) {
      await supabase.functions.invoke("send-transactional-email", {
        body: {
          templateName: "email-delivery-alert",
          recipientEmail: ADMIN_EMAIL,
          idempotencyKey: `webhook-failure-${data?.id || crypto.randomUUID()}`,
          templateData: {
            subject: `Stripe webhook failure: ${args.stage}`,
            kind: `stripe-webhook-${args.stage}`,
            recipient: args.eventType || "n/a",
            errorMessage: args.message.slice(0, 600),
            metadata: { event_id: args.eventId || null, ...(args.context || {}) },
            detectedAt: new Date().toISOString(),
          },
        },
      });
      if (data?.id) {
        await supabase.from("webhook_failures").update({ alert_sent: true }).eq("id", data.id);
      }
    }
  } catch (e) {
    log("recordWebhookFailure failed", { err: String(e) });
  }
}

// Generate the branded PDF invoice and get a 7-day signed download URL.
async function generateInvoiceLink(
  supabase: ReturnType<typeof createClient>,
  purchaseId: string,
): Promise<string | null> {
  try {
    const { data, error } = await supabase.functions.invoke("generate-invoice-pdf", {
      body: { purchase_id: purchaseId },
    });
    if (error) {
      log("Invoice generation error", { err: error.message });
      return null;
    }
    return (data as { url?: string } | null)?.url || null;
  } catch (e) {
    log("Invoice generation invoke failed", { err: String(e) });
    return null;
  }
}

// Generate the branded "thank you / receipt" PDF with retry. Updates
// purchases.receipt_pdf_attempts / receipt_pdf_last_error so a missing receipt
// is observable. Returns a signed URL or null on permanent failure.
async function generateReceiptLink(
  supabase: ReturnType<typeof createClient>,
  purchaseId: string,
): Promise<string | null> {
  const maxAttempts = 3;
  let lastErr: string | null = null;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const { data, error } = await supabase.functions.invoke("generate-receipt-pdf", {
        body: { purchase_id: purchaseId },
      });
      if (error) {
        lastErr = error.message || String(error);
      } else {
        const url = (data as { url?: string } | null)?.url || null;
        if (url) {
          await supabase
            .from("purchases")
            .update({ receipt_pdf_attempts: attempt, receipt_pdf_last_error: null })
            .eq("id", purchaseId);
          return url;
        }
        lastErr = "no_url_in_response";
      }
    } catch (e) {
      lastErr = String(e);
    }
    log("Receipt generation attempt failed", { attempt, purchaseId, err: lastErr });
    // exponential backoff: 400ms, 1.2s
    if (attempt < maxAttempts) await new Promise(r => setTimeout(r, 400 * attempt * attempt));
  }
  await supabase
    .from("purchases")
    .update({ receipt_pdf_attempts: maxAttempts, receipt_pdf_last_error: (lastErr || "unknown").slice(0, 500) })
    .eq("id", purchaseId);
  await recordWebhookFailure(supabase, {
    stage: "receipt_pdf",
    message: `Receipt PDF generation failed after ${maxAttempts} attempts: ${lastErr}`,
    context: { purchase_id: purchaseId },
  });
  return null;
}

// Branded receipt emails — routed through Lovable Emails (send-transactional-email).
// Sends two emails: one to the client, one to the admin (with the client's email
// embedded so the admin can reply/contact directly).
// `mode` switches between first-purchase and subscription renewal templates.
async function sendBrandedReceipt(
  supabase: ReturnType<typeof createClient>,
  args: {
    email: string;
    customerName?: string | null;
    customerPhone?: string | null;
    items: { name: string; price: string; duration?: string; quantity: number }[];
    total: string;
    currency: string;
    billingMode: "payment" | "subscription";
    renewalDate?: string | null;
    stripeSessionId?: string;
    stripeSubscriptionId?: string;
    serviceLocation?: string | null;
    invoiceUrl?: string | null;
    receiptUrl?: string | null;
    displayId?: string | null;
    mode?: "purchase" | "renewal";
    selfTestRunId?: string | null;
  },
): Promise<{ client: { ok: boolean; messageId: string; error?: string }; admin: { ok: boolean; messageId: string; error?: string } }> {
  const mode = args.mode || "purchase";
  const clientTemplate = mode === "renewal" ? "subscription-renewal-client" : "purchase-receipt-client";
  const adminTemplate = mode === "renewal" ? "subscription-renewal-admin" : "purchase-receipt-admin";
  const idemBase = args.stripeSessionId || args.stripeSubscriptionId || crypto.randomUUID();
  const result = {
    client: { ok: false, messageId: `${mode}-client-${idemBase}` },
    admin: { ok: false, messageId: `${mode}-admin-${idemBase}` },
  };

  const baseData = {
    customerName: args.customerName || undefined,
    items: args.items,
    total: args.total,
    currency: args.currency,
    billingMode: args.billingMode,
    renewalDate: args.renewalDate || null,
    serviceLocation: args.serviceLocation || null,
    invoiceUrl: args.invoiceUrl || null,
    receiptUrl: args.receiptUrl || null,
    displayId: args.displayId || undefined,
  };

  try {
    const { error } = await supabase.functions.invoke("send-transactional-email", {
      body: {
        templateName: clientTemplate,
        recipientEmail: args.email,
        messageId: result.client.messageId,
        idempotencyKey: result.client.messageId,
        templateData: baseData,
      },
    });
    if (error) throw error;
    result.client.ok = true;
  } catch (e) {
    log("Client receipt invoke failed", { err: String(e) });
    result.client.error = String(e);
  }

  try {
    const { error } = await supabase.functions.invoke("send-transactional-email", {
      body: {
        templateName: adminTemplate,
        recipientEmail: ADMIN_EMAIL,
        messageId: result.admin.messageId,
        idempotencyKey: result.admin.messageId,
        templateData: {
          ...baseData,
          customerEmail: args.email,
          customerPhone: args.customerPhone || undefined,
          stripeSessionId: args.stripeSessionId,
          stripeSubscriptionId: args.stripeSubscriptionId,
        },
      },
    });
    if (error) throw error;
    result.admin.ok = true;
  } catch (e) {
    log("Admin receipt invoke failed", { err: String(e) });
    result.admin.error = String(e);
  }

  if (args.selfTestRunId) {
    await logAudit(supabase, {
      stage: "self_test_client_email_queued",
      status: result.client.ok ? "success" : "error",
      sessionId: args.stripeSessionId,
      selfTestRunId: args.selfTestRunId,
      idempotencyKey: result.client.messageId,
      message: result.client.ok ? `client receipt queued for ${args.email}` : result.client.error,
      context: { recipient: args.email, message_id: result.client.messageId },
    });
    await logAudit(supabase, {
      stage: "self_test_admin_email_queued",
      status: result.admin.ok ? "success" : "error",
      sessionId: args.stripeSessionId,
      selfTestRunId: args.selfTestRunId,
      idempotencyKey: result.admin.messageId,
      message: result.admin.ok ? `admin notification queued for ${ADMIN_EMAIL}` : result.admin.error,
      context: { recipient: ADMIN_EMAIL, message_id: result.admin.messageId },
    });
  }

  return result;
}


// Refund / cancellation notification — call the dedicated function which is public (no auth).
async function sendRefundNotification(
  supabase: ReturnType<typeof createClient>,
  args: { email: string; amount: string; reason: "refund" | "cancellation" },
) {
  try {
    await supabase.functions.invoke("send-refund-notification", {
      body: { email: args.email, amount: args.amount, reason: args.reason },
    });
  } catch (e) {
    log("Refund notification invoke failed", { err: String(e) });
  }
}

function formatMoney(cents: number, currency: string) {
  try {
    return new Intl.NumberFormat("en", {
      style: "currency",
      currency: currency.toUpperCase(),
    }).format(cents / 100);
  } catch {
    return `${(cents / 100).toFixed(2)} ${currency.toUpperCase()}`;
  }
}

async function handleCheckoutCompleted(
  stripe: Stripe,
  supabase: ReturnType<typeof createClient>,
  session: Stripe.Checkout.Session,
  eventId?: string,
) {
  // Nothing is unlocked and no receipt is sent until Stripe reports the money as received.
  const paid = checkPaidSession(session, isLiveStripeKey(Deno.env.get("STRIPE_SECRET_KEY")));
  if (!paid.ok) {
    log("Session not paid — purchase not recorded", { id: session.id, reason: paid.reason });
    await logAudit(supabase, {
      stage: "db_upsert", status: "skip",
      sessionId: session.id, eventId,
      message: `not recorded: ${paid.reason}`,
    });
    return;
  }

  // A paid booking keeps its time from here on; its own failure never blocks the purchase record.
  try {
    await confirmPaidBooking(supabase, session);
  } catch (e) {
    log("Booking confirmation failed", { err: e instanceof Error ? e.name : "unknown" });
  }

  const email = (session.customer_details?.email || session.customer_email || "").toLowerCase();
  if (!email) {
    log("No email on session", { id: session.id });
    return;
  }

  const meta = session.metadata || {};
  const selfTestRunId = meta.self_test_run_id || null;
  const billingMode = session.mode === "subscription" ? "subscription" : "payment";

  let periodEnd: string | null = null;
  let periodStart: string | null = null;
  let subscriptionId: string | null = null;
  let invoiceId: string | null = null;
  let priceId = meta.priceId || "";
  const monthsCount = meta.monthsCount ? Number(meta.monthsCount) : null;

  if (billingMode === "subscription" && session.subscription) {
    subscriptionId = String(session.subscription);
    const sub = await stripe.subscriptions.retrieve(subscriptionId);
    // Apply cancel_at from metadata if not already set (Stripe Checkout doesn't
    // accept subscription_data.cancel_at on creation, so we set it here).
    const desiredCancelAt = sub.metadata?.cancel_at ? Number(sub.metadata.cancel_at) : null;
    let effectiveCancelAt = sub.cancel_at;
    if (desiredCancelAt && !sub.cancel_at) {
      try {
        const updated = await stripe.subscriptions.update(subscriptionId, { cancel_at: desiredCancelAt });
        effectiveCancelAt = updated.cancel_at;
      } catch (e) {
        console.error("[stripe-webhook] failed to set cancel_at", e);
      }
    }
    periodStart = new Date(sub.current_period_start * 1000).toISOString();
    periodEnd = effectiveCancelAt
      ? new Date(effectiveCancelAt * 1000).toISOString()
      : new Date(sub.current_period_end * 1000).toISOString();
    priceId = sub.items.data[0]?.price?.id || priceId;
  } else {
    const months = monthsCount || 1;
    periodStart = new Date().toISOString();
    periodEnd = new Date(Date.now() + months * 30 * 24 * 3600 * 1000).toISOString();
  }
  if (session.invoice) invoiceId = String(session.invoice);

  const amountCents = session.amount_total || 0;
  const currency = (session.currency || "eur").toLowerCase();

  const customerName = session.customer_details?.name || meta.customer_name || null;
  const customerPhone = session.customer_details?.phone || meta.customer_phone || null;

  const row = {
    user_email: email,
    customer_name: customerName,
    customer_phone: customerPhone,
    stripe_session_id: session.id,
    stripe_subscription_id: subscriptionId,
    stripe_customer_id: session.customer ? String(session.customer) : null,
    stripe_invoice_id: invoiceId,
    price_id: priceId || "unknown",
    amount_cents: amountCents,
    currency,
    plan_name: meta.plan_name || null,
    category: meta.category || null,
    pack_type: meta.pack_type || null,
    duration: meta.duration || null,
    billing_mode: billingMode,
    months_count: monthsCount,
    status: "active",
    period_start: periodStart,
    period_end: periodEnd,
    metadata: meta,
    notification_status: "purchased",
  };

  const { data: inserted, error } = await supabase
    .from("purchases")
    .upsert(row, { onConflict: "stripe_session_id" })
    .select("id, display_id, receipt_email_sent_at")
    .single();

  if (error) {
    log("Failed to insert purchase", { err: error.message });
    await logAudit(supabase, {
      stage: "db_upsert", status: "error",
      sessionId: session.id, eventId,
      selfTestRunId,
      message: error.message,
    });
    await recordWebhookFailure(supabase, {
      stage: "db_update",
      eventType: "checkout.session.completed",
      message: `purchases upsert failed: ${error.message}`,
      context: { session_id: session.id, email },
    });
    return;
  }
  await logAudit(supabase, {
    stage: "db_upsert", status: "success",
    sessionId: session.id, eventId, purchaseId: inserted?.id || null,
    selfTestRunId,
    message: `purchase ${inserted?.display_id || inserted?.id}`,
  });

  // 7-day-before-expiration reminder
  if (periodEnd && inserted) {
    const sendAt = new Date(new Date(periodEnd).getTime() - 7 * 24 * 3600 * 1000);
    if (sendAt.getTime() > Date.now()) {
      await supabase.from("expiration_reminders").insert({
        purchase_id: inserted.id,
        user_email: email,
        send_at: sendAt.toISOString(),
      });
    }
  }

  // Idempotent receipt send: if we already sent it for this purchase, skip.
  if ((inserted as { receipt_email_sent_at?: string | null } | null)?.receipt_email_sent_at) {
    log("Receipt already sent — skipping duplicate", { id: inserted!.id });
    await logAudit(supabase, {
      stage: "email_sent", status: "skip",
      sessionId: session.id, eventId, purchaseId: inserted?.id || null,
      selfTestRunId,
      message: "duplicate webhook — receipt already sent",
    });
    return;
  }

  // Branded receipt email (server-side, fire-and-forget)
  try {
    let items: { name: string; price: string; quantity: number; duration?: string }[] = [];
    try {
      const raw = JSON.parse(meta.items || "[]") as { name: string; qty: number; priceId?: string }[];
      // Quantities on the receipt are the ones Stripe charged, not the ones the
      // checkout request claimed. Request labels are kept for display only.
      let charged: Map<string, number> | null = null;
      try {
        const lines = await stripe.checkout.sessions.listLineItems(session.id, { limit: 100 });
        charged = new Map();
        for (const l of lines.data) {
          const id = typeof l.price === "object" && l.price ? l.price.id : "";
          if (id) charged.set(id, (charged.get(id) || 0) + (l.quantity || 0));
        }
      } catch { /* fall back to the recorded quantities */ }
      items = raw
        .filter(i => !charged || !i.priceId || charged.has(i.priceId))
        .map(i => ({
          name: i.name,
          price: formatMoney(amountCents, currency),
          quantity: (charged && i.priceId ? charged.get(i.priceId) : undefined) || i.qty || 1,
        }));
    } catch { /* ignore parse error */ }
    if (items.length === 0) {
      items = [{
        name: meta.plan_name || `${meta.category || "Plan"} ${meta.pack_type || ""} ${meta.duration || ""}`.trim(),
        price: formatMoney(amountCents, currency),
        quantity: 1,
        duration: meta.duration || undefined,
      }];
    }
    const serviceLocation = (meta.service_location as string) || (billingMode === "subscription" ? "online" : null);
    const invoiceUrl = inserted ? await generateInvoiceLink(supabase, inserted.id) : null;
    const receiptUrl = inserted ? await generateReceiptLink(supabase, inserted.id) : null;
    await logAudit(supabase, {
      stage: "pdf_generated", status: receiptUrl ? "success" : "error",
      sessionId: session.id, eventId, purchaseId: inserted?.id || null,
      selfTestRunId,
      message: receiptUrl ? "receipt PDF ready" : "receipt PDF generation failed",
    });
    const emailResult = await sendBrandedReceipt(supabase, {
      email,
      customerName,
      customerPhone,
      items,
      total: formatMoney(amountCents, currency),
      currency,
      billingMode,
      renewalDate: billingMode === "subscription" ? periodEnd : null,
      stripeSessionId: session.id,
      stripeSubscriptionId: subscriptionId || undefined,
      serviceLocation,
      invoiceUrl,
      receiptUrl,
      displayId: (inserted as { display_id?: string } | null)?.display_id || null,
      mode: "purchase",
      selfTestRunId,
    });
    const emailOk = emailResult.client.ok && emailResult.admin.ok;
    await logAudit(supabase, {
      stage: "email_sent", status: emailOk ? "success" : "error",
      sessionId: session.id, eventId, purchaseId: inserted?.id || null,
      selfTestRunId,
      message: emailOk ? `client=${email} admin=${ADMIN_EMAIL}` : `client=${emailResult.client.ok} admin=${emailResult.admin.ok}`,
      context: emailResult,
    });

    if (!emailOk) {
      await recordWebhookFailure(supabase, {
        stage: "receipt_send",
        eventType: "checkout.session.completed",
        message: `Receipt email queue failed: client=${emailResult.client.error || "ok"}; admin=${emailResult.admin.error || "ok"}`,
        context: { purchase_id: inserted?.id, session_id: session.id, self_test_run_id: selfTestRunId },
      });
      return;
    }

    // Mark receipt as sent so a duplicate webhook never resends it.
    if (inserted) {
      await supabase
        .from("purchases")
        .update({ receipt_email_sent_at: new Date().toISOString() })
        .eq("id", inserted.id);
    }
  } catch (e) {
    log("Branded receipt prep failed", { err: String(e) });
    await logAudit(supabase, {
      stage: "email_sent", status: "error",
      sessionId: session.id, eventId, purchaseId: inserted?.id || null,
      selfTestRunId,
      message: String(e),
    });
    await recordWebhookFailure(supabase, {
      stage: "receipt_send",
      eventType: "checkout.session.completed",
      message: String(e),
      context: { purchase_id: inserted?.id, session_id: session.id },
    });
  }

  log("Purchase recorded", { id: inserted?.id, mode: billingMode });
}

async function handleInvoiceSucceeded(supabase: ReturnType<typeof createClient>, invoice: Stripe.Invoice) {
  const subId = invoice.subscription ? String(invoice.subscription) : null;
  if (!subId) return;
  const periodEnd = invoice.lines.data[0]?.period?.end;
  const newPeriodEnd = periodEnd ? new Date(periodEnd * 1000).toISOString() : undefined;

  const { data: purchase } = await supabase
    .from("purchases")
    .update({ status: "active", period_end: newPeriodEnd })
    .eq("stripe_subscription_id", subId)
    .select("id, user_email, amount_cents, currency, plan_name, duration, metadata")
    .maybeSingle();

  log("Subscription renewed", { sub: subId });

  // Only treat as renewal email if Stripe says this invoice was a renewal cycle
  // (subscription_cycle), not the first invoice (subscription_create).
  if (invoice.billing_reason !== "subscription_cycle") return;
  if (!purchase) return;

  // Schedule the next T-7 reminder for this period
  if (newPeriodEnd) {
    const sendAt = new Date(new Date(newPeriodEnd).getTime() - 7 * 24 * 3600 * 1000);
    if (sendAt.getTime() > Date.now()) {
      await supabase.from("expiration_reminders").insert({
        purchase_id: purchase.id,
        user_email: purchase.user_email,
        send_at: sendAt.toISOString(),
      });
    }
  }

  try {
    const amountCents = invoice.amount_paid || purchase.amount_cents || 0;
    const currency = (invoice.currency || purchase.currency || "eur").toLowerCase();
    const total = formatMoney(amountCents, currency);
    const items = [{
      name: purchase.plan_name || "Subscription",
      price: total,
      quantity: 1,
      duration: purchase.duration || undefined,
    }];
    const invoiceUrl = await generateInvoiceLink(supabase, purchase.id);
    await sendBrandedReceipt(supabase, {
      email: purchase.user_email,
      items,
      total,
      currency,
      billingMode: "subscription",
      renewalDate: newPeriodEnd || null,
      stripeSubscriptionId: subId,
      serviceLocation: (purchase.metadata as Record<string, unknown> | null)?.service_location as string | null,
      invoiceUrl,
      mode: "renewal",
    });
  } catch (e) {
    log("Renewal receipt failed", { err: String(e) });
  }
}

async function handleInvoiceFailed(
  supabase: ReturnType<typeof createClient>,
  invoice: Stripe.Invoice,
  eventId: string,
) {
  const subId = invoice.subscription ? String(invoice.subscription) : null;
  const email = (invoice.customer_email || "").toLowerCase();
  const lastErr = invoice.last_finalization_error || (invoice as unknown as { last_payment_error?: Stripe.PaymentIntent.LastPaymentError }).last_payment_error;

  await supabase.from("payment_failures").insert({
    stripe_event_id: eventId,
    stripe_invoice_id: invoice.id,
    stripe_subscription_id: subId,
    stripe_customer_id: invoice.customer ? String(invoice.customer) : null,
    user_email: email || null,
    amount_cents: invoice.amount_due || 0,
    currency: (invoice.currency || "eur").toLowerCase(),
    decline_code: (lastErr as { decline_code?: string })?.decline_code || null,
    failure_code: (lastErr as { code?: string })?.code || null,
    failure_message: (lastErr as { message?: string })?.message || null,
    next_payment_attempt: invoice.next_payment_attempt
      ? new Date(invoice.next_payment_attempt * 1000).toISOString()
      : null,
  });

  if (subId) {
    await supabase
      .from("purchases")
      .update({ status: "past_due", notification_status: "payment_failed" })
      .eq("stripe_subscription_id", subId);
  }
  log("Payment failed recorded", { sub: subId });
}

async function handleSubscriptionDeleted(supabase: ReturnType<typeof createClient>, sub: Stripe.Subscription) {
  const { data } = await supabase
    .from("purchases")
    .update({
      status: "canceled",
      canceled_at: new Date().toISOString(),
      notification_status: "canceled",
    })
    .eq("stripe_subscription_id", sub.id)
    .select("user_email, amount_cents, currency")
    .maybeSingle();

  if (data?.user_email) {
    await sendRefundNotification(supabase, {
      email: data.user_email,
      amount: formatMoney(data.amount_cents || 0, data.currency || "eur"),
      reason: "cancellation",
    });
  }
  log("Subscription canceled", { id: sub.id });
}

async function handleRefund(
  stripe: Stripe,
  supabase: ReturnType<typeof createClient>,
  charge: Stripe.Charge,
) {
  const refundedCents = charge.amount_refunded || 0;
  const currency = (charge.currency || "eur").toLowerCase();
  const customerEmail = (charge.billing_details?.email || charge.receipt_email || "").toLowerCase();

  // Find purchase via invoice (subscription) or session (one-time)
  let purchaseRow: { id: string; user_email: string } | null = null;

  if (charge.invoice) {
    const { data } = await supabase
      .from("purchases")
      .select("id, user_email")
      .eq("stripe_invoice_id", String(charge.invoice))
      .maybeSingle();
    if (data) purchaseRow = data as { id: string; user_email: string };
  }

  if (!purchaseRow && charge.payment_intent) {
    // Walk PaymentIntent → Checkout Session
    try {
      const sessions = await stripe.checkout.sessions.list({
        payment_intent: String(charge.payment_intent),
        limit: 1,
      });
      const sessionId = sessions.data[0]?.id;
      if (sessionId) {
        const { data } = await supabase
          .from("purchases")
          .select("id, user_email")
          .eq("stripe_session_id", sessionId)
          .maybeSingle();
        if (data) purchaseRow = data as { id: string; user_email: string };
      }
    } catch (e) {
      log("Session lookup for refund failed", { err: String(e) });
    }
  }

  if (purchaseRow) {
    await supabase
      .from("purchases")
      .update({
        status: "refunded",
        refunded_at: new Date().toISOString(),
        refund_amount_cents: refundedCents,
        notification_status: "refunded",
      })
      .eq("id", purchaseRow.id);

    if (purchaseRow.user_email) {
      await sendRefundNotification(supabase, {
        email: purchaseRow.user_email,
        amount: formatMoney(refundedCents, currency),
        reason: "refund",
      });
    }
    log("Refund applied to purchase", { id: purchaseRow.id, refundedCents });
  } else {
    // Fallback notification even when we couldn't match a purchase
    if (customerEmail) {
      await sendRefundNotification(supabase, {
        email: customerEmail,
        amount: formatMoney(refundedCents, currency),
        reason: "refund",
      });
    }
    log("Refund received but no matching purchase", { charge: charge.id });
  }
}

// Detect changes in Stripe payment-method configuration in LIVE mode and
// immediately alert the admin via email. Persists a snapshot to
// public.stripe_pm_snapshots so we can show diffs against last known state.
async function handlePMCUpdated(
  stripe: Stripe,
  supabase: ReturnType<typeof createClient>,
  cfg: Record<string, unknown>,
) {
  const stripeKey = Deno.env.get("STRIPE_SECRET_KEY") || "";
  const mode = stripeKey.startsWith("sk_live_") ? "live" : "test";
  if (mode !== "live") {
    log("PMC change ignored (test mode)", { id: String(cfg.id || "") });
    return;
  }

  const TARGET = ["card", "apple_pay", "google_pay", "paypal", "link"] as const;
  const PRETTY: Record<string, string> = {
    card: "Card", apple_pay: "Apple Pay", google_pay: "Google Pay", paypal: "PayPal", link: "Link",
  };

  const readState = (c: Record<string, unknown>, m: string): "enabled" | "disabled" => {
    const entry = (c[m] as Record<string, unknown> | undefined) || {};
    const dp = (entry.display_preference as Record<string, unknown> | undefined) || {};
    const v = (dp.value as string) || (dp.preference as string) || "";
    return (v === "on" || v === "default") ? "enabled" : "disabled";
  };

  const current: Record<string, "enabled" | "disabled"> = {};
  for (const m of TARGET) current[m] = readState(cfg, m);

  // Load previous snapshot (most recent) to diff.
  const { data: prevRows } = await supabase
    .from("stripe_pm_snapshots")
    .select("snapshot")
    .eq("mode", "live")
    .order("created_at", { ascending: false })
    .limit(1);
  const prevMethods = ((prevRows?.[0]?.snapshot as Record<string, unknown> | undefined)?.methods as Record<string, "enabled" | "disabled" | "unknown"> | undefined) || {};

  const changes: { method: string; before: string; after: string }[] = [];
  for (const m of TARGET) {
    const before = prevMethods[m] || "unknown";
    const after = current[m];
    if (before !== after) changes.push({ method: PRETTY[m], before, after });
  }

  // Persist snapshot regardless (for next diff).
  const willAlert = changes.length > 0;
  await supabase.from("stripe_pm_snapshots").insert({
    mode: "live",
    snapshot: { configuration_id: String(cfg.id || ""), methods: current },
    source: "webhook",
    diff: changes.length ? changes : null,
    alert_sent: willAlert,
  });

  if (!willAlert) {
    log("PMC event with no method changes", { id: String(cfg.id || "") });
    return;
  }

  try {
    await supabase.functions.invoke("send-transactional-email", {
      body: {
        templateName: "payment-methods-changed",
        recipientEmail: ADMIN_EMAIL,
        idempotencyKey: `pmc-${String(cfg.id || "")}-${Date.now()}`,
        templateData: {
          mode: "live",
          changes,
          allEnabled: TARGET.filter(m => current[m] === "enabled").map(m => PRETTY[m]),
          allDisabled: TARGET.filter(m => current[m] === "disabled").map(m => PRETTY[m]),
          detectedAt: new Date().toISOString(),
          dashboardUrl: "https://dashboard.stripe.com/settings/payment_methods",
        },
      },
    });
  } catch (e) {
    log("PMC alert email failed", { err: String(e) });
  }
  log("PMC change alert sent", { changes });
}
