// reprocess-latest-webhook: admin tool. Fetches the most recent Stripe event
// (optionally filtered by type) and forwards it to stripe-webhook for
// reprocessing via the internal replay channel. Idempotency record is
// removed first so the handler always re-runs.
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0?target=denonext";
import { createClient } from "npm:@supabase/supabase-js@2.57.2";

const ALLOWED_ORIGINS = [
  "https://0d050adf-3df2-48ce-9517-90d1204fb5fd.lovableproject.com",
  "https://valorform-athlete-hub.lovable.app",
  "https://valorform.com",
  "https://www.valorform.com",
  "http://localhost:5173",
  "http://localhost:3000",
];

const corsFor = (origin: string | null) => {
  const ok = origin && (ALLOWED_ORIGINS.includes(origin)
    || origin.endsWith(".lovableproject.com")
    || origin.endsWith(".lovable.app"));
  return {
    "Access-Control-Allow-Origin": ok ? origin : ALLOWED_ORIGINS[0],
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
  };
};

const log = (s: string, d?: unknown) => console.log(`[REPROCESS-LATEST] ${s}${d ? ` ${JSON.stringify(d)}` : ""}`);

serve(async (req) => {
  const cors = corsFor(req.headers.get("origin"));
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { ...cors, "Content-Type": "application/json" },
      });
    }

    const supaUrl = Deno.env.get("SUPABASE_URL")!;
    const supaAnon = Deno.env.get("SUPABASE_ANON_KEY")!;
    const supaService = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    const webhookSecret = Deno.env.get("STRIPE_WEBHOOK_SECRET");
    if (!stripeKey || !webhookSecret) throw new Error("Stripe not configured");

    const userClient = createClient(supaUrl, supaAnon, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: userData, error: uErr } = await userClient.auth.getUser();
    if (uErr || !userData?.user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { ...cors, "Content-Type": "application/json" },
      });
    }

    const adminClient = createClient(supaUrl, supaService, { auth: { persistSession: false } });
    const { data: roleRow } = await adminClient
      .from("user_roles")
      .select("role")
      .eq("user_id", userData.user.id)
      .eq("role", "admin")
      .maybeSingle();
    if (!roleRow) {
      return new Response(JSON.stringify({ error: "Admin only" }), {
        status: 403, headers: { ...cors, "Content-Type": "application/json" },
      });
    }

    const body = await req.json().catch(() => ({})) as { eventType?: string };
    const eventType = body.eventType;

    const stripe = new Stripe(stripeKey, { apiVersion: "2025-08-27.basil" });
    const events = await stripe.events.list({
      limit: 1,
      ...(eventType ? { type: eventType } : {}),
    });
    const latest = events.data[0];
    if (!latest) {
      return new Response(JSON.stringify({ error: "No recent events found" }), {
        status: 404, headers: { ...cors, "Content-Type": "application/json" },
      });
    }
    log("latest event", { id: latest.id, type: latest.type });

    // Clear idempotency so it re-processes
    await adminClient.from("processed_webhooks").delete().eq("event_id", latest.id);

    const webhookUrl = `${supaUrl}/functions/v1/stripe-webhook`;
    const resp = await fetch(webhookUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-internal-replay-secret": webhookSecret,
        "Authorization": `Bearer ${supaService}`,
        "apikey": supaService,
      },
      body: JSON.stringify({ event: latest, force: true }),
    });
    const text = await resp.text();
    log("replay result", { status: resp.status });

    await adminClient.from("webhook_replay_log").insert({
      admin_user_id: userData.user.id,
      stripe_event_id: latest.id,
      event_type: latest.type,
      forced: true,
      result: resp.ok ? "success" : `error_${resp.status}`,
      notes: ("[reprocess-latest] " + text).slice(0, 500),
    });

    return new Response(JSON.stringify({
      ok: resp.ok,
      eventId: latest.id,
      eventType: latest.type,
      createdAt: new Date(latest.created * 1000).toISOString(),
      status: resp.status,
      response: text.slice(0, 2000),
    }), {
      status: 200,
      headers: { ...cors, "Content-Type": "application/json" },
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    log("ERROR", { msg });
    return new Response(JSON.stringify({ error: msg }), {
      status: 500, headers: { ...corsFor(req.headers.get("origin")), "Content-Type": "application/json" },
    });
  }
});
