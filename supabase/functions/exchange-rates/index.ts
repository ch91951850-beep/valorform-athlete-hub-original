// Public, read-only currency rates (base EUR) for price pages.
// The upstream provider is asked at most once a day; every visitor gets the stored copy,
// so browsers never contact the provider themselves.
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
const DAY_MS = 24 * 60 * 60 * 1000;
const UPSTREAM = "https://api.exchangerate-api.com/v4/latest/EUR";

type Rates = Record<string, number>;
let memory: { rates: Rates; fetchedAt: number } | null = null;

function cleanRates(input: unknown): Rates | null {
  if (!input || typeof input !== "object") return null;
  const out: Rates = {};
  for (const [code, value] of Object.entries(input as Record<string, unknown>)) {
    if (/^[A-Z]{3}$/.test(code) && typeof value === "number" && Number.isFinite(value) && value > 0) out[code] = value;
  }
  out.EUR = 1;
  return Object.keys(out).length > 20 ? out : null;
}

const respond = (body: unknown, status: number, maxAge: number) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": maxAge ? `public, max-age=${maxAge}` : "no-store" },
  });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "GET") return respond({ error: "method_not_allowed" }, 405, 0);

  const now = Date.now();
  if (memory && now - memory.fetchedAt < DAY_MS) {
    return respond({ base: "EUR", rates: memory.rates, fetchedAt: new Date(memory.fetchedAt).toISOString() }, 200, 3600);
  }

  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data: row } = await db.from("exchange_rate_cache").select("rates, fetched_at").eq("id", 1).maybeSingle();
  const stored = row ? { rates: cleanRates(row.rates), fetchedAt: Date.parse(row.fetched_at) } : null;
  if (stored?.rates && now - stored.fetchedAt < DAY_MS) {
    memory = { rates: stored.rates, fetchedAt: stored.fetchedAt };
    return respond({ base: "EUR", rates: stored.rates, fetchedAt: row!.fetched_at }, 200, 3600);
  }

  try {
    const upstream = await fetch(UPSTREAM, { signal: AbortSignal.timeout(8000) });
    if (!upstream.ok) throw new Error(`upstream ${upstream.status}`);
    const fresh = cleanRates((await upstream.json())?.rates);
    if (!fresh) throw new Error("upstream returned no usable rates");
    const fetchedAt = new Date(now).toISOString();
    const { error } = await db.from("exchange_rate_cache").upsert({ id: 1, rates: fresh, fetched_at: fetchedAt });
    if (error) console.error("[exchange-rates] could not store rates", error.message);
    memory = { rates: fresh, fetchedAt: now };
    return respond({ base: "EUR", rates: fresh, fetchedAt }, 200, 3600);
  } catch (error) {
    console.error("[exchange-rates] refresh failed", (error as Error).message);
    // Yesterday's rates are better than none; the page keeps its built-in rates otherwise.
    if (stored?.rates) return respond({ base: "EUR", rates: stored.rates, fetchedAt: row!.fetched_at, stale: true }, 200, 600);
    return respond({ error: "rates_unavailable" }, 503, 0);
  }
});
