// Admin-only webhook replay tool. Fetches a Stripe event by ID and
// forwards it to the live stripe-webhook function over an internal channel.
// Used to verify entitlements and idempotency without re-charging anyone.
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

const cors = (origin: string | null) => {
  const ok = origin && (ALLOWED_ORIGINS.includes(origin) ||
    origin.endsWith(".lovableproject.com") || origin.endsWith(".lovable.app"));
  return {
    "Access-Control-Allow-Origin": ok ? origin : ALLOWED_ORIGINS[0],
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
  };
};

const log = (s: string, d?: unknown) => console.log(`[WEBHOOK-REPLAY] ${s}${d ? ` ${JSON.stringify(d)}` : ""}`);

serve(async (req) => {
  const corsHeaders = cors(req.headers.get("origin"));
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    // Verify admin caller
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const userJwt = authHeader.replace("Bearer ", "");

    const supaUrl = Deno.env.get("SUPABASE_URL")!;
    const supaAnon = Deno.env.get("SUPABASE_ANON_KEY")!;
    const supaService = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    const webhookSecret = Deno.env.get("STRIPE_WEBHOOK_SECRET");
    if (!stripeKey || !webhookSecret) throw new Error("Stripe not configured");

    const userClient = createClient(supaUrl, supaAnon, {
      global: { headers: { Authorization: `Bearer ${userJwt}` } },
    });
    const { data: userData, error: uErr } = await userClient.auth.getUser();
    if (uErr || !userData?.user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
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
        status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { eventId: rawEventId, sessionId, force } = await req.json() as {
      eventId?: string; sessionId?: string; force?: boolean;
    };
    const stripe = new Stripe(stripeKey, { apiVersion: "2025-08-27.basil" });

    let eventId = rawEventId || "";
    if (!eventId && sessionId) {
      if (!sessionId.startsWith("cs_")) {
        return new Response(JSON.stringify({ error: "Invalid sessionId (must start with cs_)" }), {
          status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      // Find the most recent checkout.session.completed event for this session
      const list = await stripe.events.list({ type: "checkout.session.completed", limit: 100 });
      const match = list.data.find(e => {
        const obj = e.data?.object as { id?: string } | undefined;
        return obj?.id === sessionId;
      });
      if (!match) {
        return new Response(JSON.stringify({ error: `No checkout.session.completed event found for ${sessionId}` }), {
          status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      eventId = match.id;
    }

    if (!eventId || !eventId.startsWith("evt_")) {
      return new Response(JSON.stringify({ error: "Provide eventId (evt_...) or sessionId (cs_...)" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const event = await stripe.events.retrieve(eventId);
    log("retrieved event", { id: event.id, type: event.type });

    if (force) {
      // Remove idempotency record so the handler re-processes
      await adminClient.from("processed_webhooks").delete().eq("event_id", event.id);
    }

    // Forward to live stripe-webhook over internal channel
    const webhookUrl = `${supaUrl}/functions/v1/stripe-webhook`;
    const resp = await fetch(webhookUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-internal-replay-secret": webhookSecret,
        "Authorization": `Bearer ${supaService}`,
        "apikey": supaService,
      },
      body: JSON.stringify({ event, force: !!force }),
    });
    const text = await resp.text();
    log("replay result", { status: resp.status });

    await adminClient.from("webhook_replay_log").insert({
      admin_user_id: userData.user.id,
      stripe_event_id: event.id,
      event_type: event.type,
      forced: !!force,
      result: resp.ok ? "success" : `error_${resp.status}`,
      notes: text.slice(0, 500),
    });

    return new Response(JSON.stringify({
      ok: resp.ok,
      status: resp.status,
      eventType: event.type,
      response: text.slice(0, 2000),
    }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    log("ERROR", { msg });
    return new Response(JSON.stringify({ error: msg }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
