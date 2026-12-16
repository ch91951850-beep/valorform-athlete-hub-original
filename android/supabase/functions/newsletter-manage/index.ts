// Subscriber-facing edge function for managing a newsletter subscription via a
// signed manage_token embedded in the footer of every daily email.
// GET  ?token=xxx           -> { email, topics, unsubscribed }
// POST { token, topics? }   -> updates topic selection (1..3 of allowed values)
// POST { token, unsubscribe:true } -> marks the subscription as unsubscribed
// POST { token, confirm:true } -> confirms the address (double opt-in); the
//   token is only ever delivered to that mailbox, so holding it proves ownership
import { createClient } from "npm:@supabase/supabase-js@2";

const ALLOWED = ["nutrition", "performance", "psychology"] as const;
type Topic = typeof ALLOWED[number];

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status, headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  const url = new URL(req.url);
  const sb = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );

  let token = url.searchParams.get("token");
  let body: { token?: string; topics?: unknown; unsubscribe?: boolean; confirm?: boolean } = {};
  if (req.method === "POST") {
    try { body = await req.json(); } catch { /* keep default */ }
    if (!token && typeof body.token === "string") token = body.token;
  }
  if (!token || !UUID_RE.test(token)) return json({ error: "invalid_token" }, 400);

  const { data: sub, error: lookupErr } = await sb
    .from("newsletter_subscribers")
    .select("id,email,topics,unsubscribed_at,manage_token,is_confirmed")
    .eq("manage_token", token)
    .maybeSingle();
  if (lookupErr) return json({ error: "lookup_failed" }, 500);
  if (!sub) return json({ error: "not_found" }, 404);

  if (req.method === "GET") {
    // Withdrawal revokes this management link immediately, including reads.
    if (sub.unsubscribed_at) return json({ error: "subscription_inactive" }, 409);
    return json({
      email: sub.email, topics: sub.topics ?? [],
      unsubscribed: false,
      confirmed: !!sub.is_confirmed,
    });
  }

  if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405);

  // An old management link cannot restore consent after withdrawal.
  if (sub.unsubscribed_at && body.unsubscribe !== true) {
    return json({ error: "subscription_inactive" }, 409);
  }

  if (body.confirm === true) {
    if (!sub.is_confirmed) {
      const { data, error } = await sb.from("newsletter_subscribers")
        .update({ is_confirmed: true })
        .eq("id", sub.id).is("unsubscribed_at", null)
        .select("id").maybeSingle();
      if (error) return json({ error: "update_failed" }, 500);
      if (!data) return json({ error: "subscription_inactive" }, 409);
    }
    return json({ ok: true, confirmed: true });
  }

  if (body.unsubscribe === true) {
    const { error } = await sb.from("newsletter_subscribers")
      .update({ unsubscribed_at: new Date().toISOString() })
      .eq("id", sub.id);
    if (error) return json({ error: "update_failed" }, 500);
    return json({ ok: true, unsubscribed: true });
  }

  if (Array.isArray(body.topics)) {
    const cleaned = Array.from(new Set(
      body.topics
        .filter((t): t is string => typeof t === "string")
        .filter((t): t is Topic => (ALLOWED as readonly string[]).includes(t)),
    ));
    if (cleaned.length < 1 || cleaned.length > 3) {
      return json({ error: "invalid_topics" }, 400);
    }
    const { data, error } = await sb.from("newsletter_subscribers")
      .update({ topics: cleaned })
      .eq("id", sub.id).is("unsubscribed_at", null)
      .select("id").maybeSingle();
    if (error) return json({ error: "update_failed" }, 500);
    if (!data) return json({ error: "subscription_inactive" }, 409);
    return json({ ok: true, topics: cleaned });
  }

  return json({ error: "nothing_to_update" }, 400);
});
