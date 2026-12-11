import type { SupabaseClient } from "@supabase/supabase-js";
import { currentLocalePrefix } from "@/lib/locale";

// Capture before the auth SDK consumes and removes callback credentials.
export const initialAuthUrl = typeof window === "undefined" ? "" : window.location.href;

export function isAuthReturn(url: string): boolean {
  if (!url) return false;
  const parsed = new URL(url);
  const hash = new URLSearchParams(parsed.hash.slice(1));
  return /\/verify-email\/?$/.test(parsed.pathname) ||
    parsed.searchParams.has("code") || parsed.searchParams.has("token_hash") ||
    hash.has("access_token") || hash.has("error");
}

export function verificationRedirectUrl(): string {
  const locale = currentLocalePrefix();
  return `${window.location.origin}${locale ? `/${locale}` : ""}/verify-email`;
}

export type VerificationResult = { status: "success" | "pending" | "error"; message?: string };

export async function completeEmailVerification(auth: SupabaseClient["auth"], url: string): Promise<VerificationResult> {
  const parsed = new URL(url);
  const query = parsed.searchParams;
  const hash = new URLSearchParams(parsed.hash.slice(1));
  const callbackError = query.get("error_description") || hash.get("error_description") ||
    query.get("error") || hash.get("error");
  if (callbackError) return { status: "error", message: callbackError };

  const tokenHash = query.get("token_hash");
  if (tokenHash) {
    const type = query.get("type");
    if (type !== "email" && type !== "signup") return { status: "error" };
    const { error } = await auth.verifyOtp({ token_hash: tokenHash, type });
    if (error) return { status: "error", message: error.message };
  } else {
    // Wait for the SDK's implicit/PKCE initialization, rather than replaying a
    // consumed one-use token or racing its session persistence.
    const { data: { session }, error } = await auth.getSession();
    if (error) return { status: "error", message: error.message };
    if (!session && query.has("code")) {
      const { error: exchangeError } = await auth.exchangeCodeForSession(query.get("code")!);
      if (exchangeError) return { status: "error", message: exchangeError.message };
    }
  }

  // A URL or cached session is not proof of email verification.
  const { data: { user }, error } = await auth.getUser();
  if (user?.email_confirmed_at && !error) {
    sessionStorage.setItem("valorform_session_active", "true");
    return { status: "success" };
  }
  const hasCredentials = !!tokenHash || query.has("code") || hash.has("access_token");
  return hasCredentials ? { status: "error", message: error?.message } : { status: "pending" };
}
