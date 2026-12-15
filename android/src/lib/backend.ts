import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { initialAuthUrl, isAuthReturn } from "@/lib/emailVerification";

/**
 * The account/backend library is large, so pages every visitor opens never
 * import it directly. They ask for it here, and it downloads only when it is
 * needed: a stored sign-in, an account page, or an action that talks to the
 * backend (newsletter sign-up, chat message, sign-out).
 */
let pending: Promise<SupabaseClient<Database>> | null = null;

export function loadBackend(): Promise<SupabaseClient<Database>> {
  if (!pending) {
    pending = import("@/integrations/supabase/client").then((m) => m.supabase);
    // A failed download (offline) must not block a later attempt.
    pending.catch(() => {
      pending = null;
    });
  }
  return pending;
}

const PREVIEW_ZONES = ["lovableproject.com", "lovableproject-dev.com", "lovable.app", "gpt-eng.com", "gptengineer.run"];

/** In the framed editor preview the sign-in is kept by the editor, not in this page's storage. */
function framedPreview(): boolean {
  try {
    const host = window.location.hostname;
    const onPreview = PREVIEW_ZONES.some((z) => host === z || host.endsWith("." + z));
    return onPreview && window.parent !== window;
  } catch {
    return true;
  }
}

/** True when a sign-in may exist, so the account library has to be loaded to check it. */
export function hasSessionHint(storage?: Pick<Storage, "length" | "key">): boolean {
  if (typeof window === "undefined") return false;
  if (isAuthReturn(initialAuthUrl)) return true;
  if (!storage && framedPreview()) return true;
  try {
    const store = storage ?? window.localStorage;
    for (let i = 0; i < store.length; i++) {
      const key = store.key(i);
      if (key && /^sb-.+-auth-token/.test(key)) return true;
    }
    return false;
  } catch {
    // Storage blocked: sessions live in memory only, so none can be stored.
    return false;
  }
}
