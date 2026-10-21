// Resend webhook receiver for newsletter delivery events.
// Configure the webhook URL in the Resend dashboard as:
//   https://<project-ref>.functions.supabase.co/resend-webhook?secret=<RESEND_WEBHOOK_SECRET>
// (or send a matching value in the `x-resend-webhook-secret` header).
//
// Handles: email.delivered, email.bounced, email.complained, email.opened, email.clicked.
// Updates the matching newsletter_send_log row(s) by resend_message_id.
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const WEBHOOK_SECRET = Deno.env.get("RESEND_WEBHOOK_SECRET") ?? "";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, content-type, x-resend-webhook-secret, svix-id, svix-timestamp, svix-signature",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

type ResendEvent = {
  type: string;
  created_at?: string;
  data?: {
    email_id?: string;
    to?: string[] | string;
    bounce?: { message?: string };
    click?: { link?: string };
  };
};

const EVENT_MAP: Record<string, { status?: string; column?: string }> = {
  "email.delivered":  { status: "sent",       column: "delivered_at" },
  "email.bounced":    { status: "bounced",    column: "bounced_at" },
  "email.complained": { status: "complained", column: "complained_at" },
  "email.opened":     {                       column: "opened_at" },
  "email.clicked":    {                       column: "clicked_at" },
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "method_not_allowed" }), {
      status: 405, headers: { ...cors, "Content-Type": "application/json" },
    });
  }

  // Verify shared secret (query param OR header). Constant-time comparison.
  const url = new URL(req.url);
  const provided =
    url.searchParams.get("secret") ??
    req.headers.get("x-resend-webhook-secret") ??
    "";
  if (!WEBHOOK_SECRET || !safeEq(provided, WEBHOOK_SECRET)) {
    return new Response(JSON.stringify({ error: "unauthorized" }), {
      status: 401, headers: { ...cors, "Content-Type": "application/json" },
    });
  }

  let event: ResendEvent;
  try { event = await req.json() as ResendEvent; }
  catch {
    return new Response(JSON.stringify({ error: "invalid_json" }), {
      status: 400, headers: { ...cors, "Content-Type": "application/json" },
    });
  }

  const messageId = event?.data?.email_id;
  const mapping = EVENT_MAP[event.type];
  if (!messageId || !mapping) {
    // Unknown event — ack so Resend doesn't retry forever.
    return new Response(JSON.stringify({ ok: true, ignored: true }), {
      status: 200, headers: { ...cors, "Content-Type": "application/json" },
    });
  }

  const sb = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
  const ts = event.created_at ? new Date(event.created_at).toISOString() : new Date().toISOString();
  const update: Record<string, unknown> = { [mapping.column!]: ts };
  if (mapping.status) update.status = mapping.status;
  if (event.type === "email.bounced" && event.data?.bounce?.message) {
    update.error_message = String(event.data.bounce.message).slice(0, 500);
  }

  const { error, count } = await sb
    .from("newsletter_send_log")
    .update(update, { count: "exact" })
    .eq("resend_message_id", messageId);

  if (error) {
    console.error("[resend-webhook] update failed", error.message);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500, headers: { ...cors, "Content-Type": "application/json" },
    });
  }

  return new Response(JSON.stringify({ ok: true, matched: count ?? 0, type: event.type }), {
    status: 200, headers: { ...cors, "Content-Type": "application/json" },
  });
});

function safeEq(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
