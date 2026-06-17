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
    const { sessionId } = await req.json() as { sessionId?: string };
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
    try {
      const { data: pr } = await admin.from("purchases")
        .select("display_id").eq("stripe_session_id", sessionId).maybeSingle();
      displayId = (pr as { display_id?: string } | null)?.display_id;
    } catch { /* ignore */ }

    const payload = {
      templateName: "purchase-receipt-admin",
      recipientEmail: "startupidea2026@gmail.com",
      idempotencyKey: `admin-notify-${sessionId}`,
      templateData: {
        customerEmail: cd?.email || md.customer_email || "(unknown)",
        customerName: cd?.name || md.customer_name || "",
        customerPhone: cd?.phone || md.customer_phone || "",
        items,
        total,
        currency: (session.currency ?? "eur").toUpperCase(),
        billingMode: session.mode === "subscription" ? "subscription" : "payment",
        stripeSessionId: sessionId,
        serviceLocation: md.service_location || null,
        displayId,
        orderDate: new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }),
      },
    };

    const resp = await fetch(`${supaUrl}/functions/v1/send-transactional-email`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${supaService}`,
        "apikey": supaService,
      },
      body: JSON.stringify(payload),
    });
    const text = await resp.text();
    log("admin email dispatched", { ok: resp.ok, status: resp.status });

    return new Response(JSON.stringify({ ok: resp.ok, status: resp.status, response: text.slice(0, 500) }), {
      status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    log("ERROR", { msg });
    return new Response(JSON.stringify({ error: msg }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
