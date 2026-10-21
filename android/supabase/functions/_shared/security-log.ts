// Centralized helper for writing security-relevant events from any edge function.
// Never throws — security logging must never break the caller's response.
import { createClient } from "npm:@supabase/supabase-js@2";

export type SecuritySeverity = "info" | "warn" | "high" | "critical";

export interface SecurityEvent {
  event_type: string;        // e.g. "auth_failure", "pdf_generation_denied"
  severity?: SecuritySeverity;
  source: string;            // function name, e.g. "send-newsletter-confirmation"
  user_id?: string | null;
  request?: Request;
  details?: Record<string, unknown>;
}

async function hashIp(ip: string): Promise<string> {
  const enc = new TextEncoder().encode(ip);
  const digest = await crypto.subtle.digest("SHA-256", enc);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("")
    .slice(0, 32);
}

function getIp(req?: Request): string | undefined {
  if (!req) return undefined;
  const xff = req.headers.get("x-forwarded-for");
  if (xff) return xff.split(",")[0]!.trim();
  return req.headers.get("x-real-ip") ?? undefined;
}

/**
 * Record a security-relevant event in `public.security_events`. Safe to await
 * or fire-and-forget — errors are swallowed and logged to the function console.
 */
export async function logSecurityEvent(ev: SecurityEvent): Promise<void> {
  try {
    const url = Deno.env.get("SUPABASE_URL");
    const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!url || !key) return;
    const sb = createClient(url, key);
    const ip = getIp(ev.request);
    const row = {
      event_type: ev.event_type,
      severity: ev.severity ?? "info",
      source: ev.source,
      user_id: ev.user_id ?? null,
      ip_hash: ip ? await hashIp(ip) : null,
      user_agent: ev.request?.headers.get("user-agent")?.slice(0, 256) ?? null,
      details: ev.details ?? {},
    };
    const { error } = await sb.from("security_events").insert(row);
    if (error) console.warn("[security-log] insert failed:", error.message);
  } catch (e) {
    console.warn("[security-log] unexpected error:", e instanceof Error ? e.message : String(e));
  }
}
