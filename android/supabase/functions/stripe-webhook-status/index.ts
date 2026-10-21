// Admin-only status check: verifies live-mode Stripe webhook endpoint(s) are
// registered to point at our function, surfaces the last processed event time,
// and counts recent signature/handler failures.
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0?target=denonext";
import { createClient } from "npm:@supabase/supabase-js@2.57.2";

const ALLOWED_ORIGINS = [
  "https://valorform.com",
  "https://www.valorform.com",
  "https://valorform-athlete-hub.lovable.app",
  "http://localhost:5173",
  "http://localhost:3000",
];
const corsFor = (origin: string | null) => ({
  "Access-Control-Allow-Origin":
    origin && (ALLOWED_ORIGINS.includes(origin) || origin.endsWith(".lovableproject.com") || origin.endsWith(".lovable.app"))
      ? origin
      : ALLOWED_ORIGINS[0],
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS, GET",
});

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
    if (!stripeKey) throw new Error("Stripe not configured");

    const userClient = createClient(supaUrl, supaAnon, { global: { headers: { Authorization: authHeader } } });
    const { data: userData } = await userClient.auth.getUser();
    if (!userData?.user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { ...cors, "Content-Type": "application/json" },
      });
    }
    const admin = createClient(supaUrl, supaService, { auth: { persistSession: false } });
    const { data: roleRow } = await admin.from("user_roles")
      .select("role").eq("user_id", userData.user.id).eq("role", "admin").maybeSingle();
    if (!roleRow) {
      return new Response(JSON.stringify({ error: "Admin only" }), {
        status: 403, headers: { ...cors, "Content-Type": "application/json" },
      });
    }

    const mode = stripeKey.startsWith("sk_live_") ? "live" : "test";
    const stripe = new Stripe(stripeKey, { apiVersion: "2025-08-27.basil" });
    const expectedUrl = `${supaUrl}/functions/v1/stripe-webhook`;

    const endpoints = await stripe.webhookEndpoints.list({ limit: 100 });
    const matching = endpoints.data.filter(e => (e.url || "").includes("/stripe-webhook"));
    const expectedMatch = endpoints.data.find(e => e.url === expectedUrl);

    const { data: lastEvent } = await admin
      .from("processed_webhooks")
      .select("event_id, event_type, processed_at")
      .order("processed_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    const dayAgo = new Date(Date.now() - 24 * 3600 * 1000).toISOString();
    const { data: recentFailures } = await admin
      .from("webhook_failures")
      .select("id, stage, event_type, error_message, created_at")
      .gte("created_at", dayAgo)
      .order("created_at", { ascending: false })
      .limit(10);

    const sigErrors = (recentFailures || []).filter(f =>
      (f.stage || "").includes("signature") ||
      (f.error_message || "").toLowerCase().includes("signature")
    );

    return new Response(JSON.stringify({
      mode,
      expectedUrl,
      registered: !!expectedMatch,
      expectedEndpoint: expectedMatch ? {
        id: expectedMatch.id,
        url: expectedMatch.url,
        status: expectedMatch.status,
        enabled_events: expectedMatch.enabled_events,
      } : null,
      otherEndpoints: matching.filter(e => e.url !== expectedUrl).map(e => ({
        id: e.id, url: e.url, status: e.status,
      })),
      lastEvent: lastEvent || null,
      recentFailures: recentFailures || [],
      signatureErrorCount24h: sigErrors.length,
    }), { headers: { ...cors, "Content-Type": "application/json" } });
  } catch (err) {
    return new Response(JSON.stringify({ error: err instanceof Error ? err.message : String(err) }), {
      status: 500, headers: { ...cors, "Content-Type": "application/json" },
    });
  }
});
