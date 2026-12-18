// Signs a user in with a username + password without ever revealing the
// account's email address to the caller. The username is resolved to an email
// on the server, the password is checked by the auth server, and only the
// resulting session is returned. Unknown usernames and wrong passwords get the
// same answer.
import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "https://esm.sh/zod@3.23.8";

const BodySchema = z.object({
  username: z.string().trim().min(3).max(30).regex(/^[a-zA-Z0-9_.-]+$/),
  password: z.string().min(1).max(200),
});

const json = (body: unknown, status: number) =>
  new Response(JSON.stringify(body), {
    status, headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405);

  const parsed = BodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ error: "invalid_credentials" }, 400);
  const { username, password } = parsed.data;

  const url = Deno.env.get("SUPABASE_URL")!;
  const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
    auth: { persistSession: false },
  });

  try {
    // Case-insensitive exact match; escape LIKE wildcards allowed in usernames.
    const pattern = username.replace(/[\\%_]/g, (c) => `\\${c}`);
    const { data: profile } = await admin
      .from("profiles").select("user_id").ilike("username", pattern).limit(1).maybeSingle();
    if (!profile?.user_id) return json({ error: "invalid_credentials" }, 401);

    const { data: userData } = await admin.auth.admin.getUserById(profile.user_id);
    const email = userData?.user?.email;
    if (!email) return json({ error: "invalid_credentials" }, 401);

    const anon = createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data, error } = await anon.auth.signInWithPassword({ email, password });
    if (error || !data?.session) {
      const notConfirmed = error?.message === "Email not confirmed";
      return json({ error: notConfirmed ? "email_not_confirmed" : "invalid_credentials" }, 401);
    }
    return json({
      access_token: data.session.access_token,
      refresh_token: data.session.refresh_token,
    }, 200);
  } catch (e) {
    console.error("login-with-username error", e instanceof Error ? e.message : "unknown");
    return json({ error: "login_failed" }, 500);
  }
});
