// Verifies that a request was made with the project's service-role credential.
// Never trusts an unverified token: the bearer must equal a server-held secret
// key, or be a JWT whose signature the auth server verifies.
import { createClient } from "npm:@supabase/supabase-js@2";

function collectStrings(value: unknown, out: string[]): void {
  if (typeof value === "string") out.push(value);
  else if (Array.isArray(value)) value.forEach((v) => collectStrings(v, out));
  else if (value && typeof value === "object") Object.values(value).forEach((v) => collectStrings(v, out));
}

export async function isServiceRoleRequest(req: Request): Promise<boolean> {
  const token = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "").trim();
  if (!token) return false;

  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (serviceKey && token === serviceKey) return true;

  try {
    const raw = Deno.env.get("SUPABASE_SECRET_KEYS");
    if (raw) {
      const keys: string[] = [];
      collectStrings(JSON.parse(raw), keys);
      if (keys.some((k) => k.length >= 20 && k === token)) return true;
    }
  } catch { /* not JSON — ignore */ }

  try {
    const url = Deno.env.get("SUPABASE_URL");
    const anon = Deno.env.get("SUPABASE_ANON_KEY");
    if (!url || !anon) return false;
    const client = createClient(url, anon, { auth: { persistSession: false } });
    const { data, error } = await client.auth.getClaims(token);
    if (!error && data?.claims?.role === "service_role") return true;
  } catch { /* fall through */ }

  // Last resort for service keys in another format (e.g. the one the database
  // uses for its own calls): ask the auth server to honour the token on an
  // admin-only endpoint. It verifies the signature and the role itself, so a
  // forged or lower-privilege token is refused there.
  if (!/^[A-Za-z0-9._-]{40,2048}$/.test(token)) return false;
  try {
    const url = Deno.env.get("SUPABASE_URL");
    if (!url) return false;
    const res = await fetch(`${url}/auth/v1/admin/users?page=1&per_page=1`, {
      headers: { apikey: token, Authorization: `Bearer ${token}` },
    });
    await res.body?.cancel();
    return res.status === 200;
  } catch {
    return false;
  }
}
