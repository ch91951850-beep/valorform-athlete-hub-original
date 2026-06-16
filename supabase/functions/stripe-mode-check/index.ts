// stripe-mode-check: reports whether STRIPE_SECRET_KEY is live or test
// and whether STRIPE_WEBHOOK_SECRET is configured. Admin-only.
import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  try {
    const auth = req.headers.get("Authorization") || "";
    const supa = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: auth } } });
    const { data: { user } } = await supa.auth.getUser();
    if (!user) return new Response(JSON.stringify({ error: "unauth" }), { status: 401, headers: cors });

    const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data: role } = await admin.from("user_roles").select("role").eq("user_id", user.id).eq("role", "admin").maybeSingle();
    if (!role) return new Response(JSON.stringify({ error: "forbidden" }), { status: 403, headers: cors });

    const sk = Deno.env.get("STRIPE_SECRET_KEY") || "";
    const whsec = Deno.env.get("STRIPE_WEBHOOK_SECRET") || "";
    const mode: "live" | "test" | "unknown" =
      sk.startsWith("sk_live_") || sk.startsWith("rk_live_") ? "live" :
      sk.startsWith("sk_test_") || sk.startsWith("rk_test_") ? "test" : "unknown";

    return new Response(JSON.stringify({
      mode,
      webhookSecretConfigured: whsec.startsWith("whsec_"),
      // Heuristic only — a true match can only be confirmed when Stripe sends a real event.
      webhookSecretLikelyMatchesMode: whsec.startsWith("whsec_"),
    }), { headers: { ...cors, "Content-Type": "application/json" } });
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), { status: 500, headers: cors });
  }
});
