// Single source of truth for which browser origins may be echoed in CORS
// headers or used to build redirect URLs (Stripe success/cancel/return).
// The value is parsed as a URL and compared by exact origin/hostname, so
// look-alikes such as "https://evil.com/.lovable.app" or another Lovable
// project's domain are rejected.
export const DEFAULT_ORIGIN = "https://valorform.com";

const EXACT_ORIGINS = new Set([
  "https://valorform.com",
  "https://www.valorform.com",
  "http://localhost:5173",
  "http://localhost:3000",
]);

// This project's own Lovable preview / published hosts only.
const PROJECT_HOST =
  /^(?:id-preview--|preview--)?(?:0d050adf-3df2-48ce-9517-90d1204fb5fd|valorform-athlete-hub)\.(?:lovable\.app|lovableproject\.com)$/;

/** Returns the normalized origin when it belongs to this app, otherwise null. */
export function resolveAllowedOrigin(raw: string | null | undefined): string | null {
  if (!raw || typeof raw !== "string" || raw.length > 200) return null;
  let u: URL;
  try {
    u = new URL(raw);
  } catch {
    return null;
  }
  // An Origin never carries a path, query, credentials or fragment.
  if (u.origin !== raw) return null;
  if (EXACT_ORIGINS.has(u.origin)) return u.origin;
  if (u.protocol === "https:" && u.port === "" && PROJECT_HOST.test(u.hostname)) return u.origin;
  return null;
}
