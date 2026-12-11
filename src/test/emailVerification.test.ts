import { beforeEach, describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { completeEmailVerification, isAuthReturn, verificationRedirectUrl } from "@/lib/emailVerification";

const confirmedUser = { id: "test-user", email_confirmed_at: "2026-12-11T12:00:00Z" };
const makeAuth = () => ({
  getSession: vi.fn().mockResolvedValue({ data: { session: null }, error: null }),
  getUser: vi.fn().mockResolvedValue({ data: { user: confirmedUser }, error: null }),
  verifyOtp: vi.fn().mockResolvedValue({ error: null }),
  exchangeCodeForSession: vi.fn().mockResolvedValue({ error: null }),
});
const complete = (auth: ReturnType<typeof makeAuth>, path: string) =>
  completeEmailVerification(auth as unknown as SupabaseClient["auth"], `https://valorform.com${path}`);

describe("email verification", () => {
  beforeEach(() => { sessionStorage.clear(); });
  it.each(["email", "signup"])("verifies a %s token and keeps the signed-in session", async (type) => {
    const auth = makeAuth();
    expect(await complete(auth, `/de/verify-email?token_hash=test-only&type=${type}`)).toEqual({ status: "success" });
    expect(auth.verifyOtp).toHaveBeenCalledWith({ token_hash: "test-only", type });
    expect(auth.getUser).toHaveBeenCalled();
    expect(sessionStorage.getItem("valorform_session_active")).toBe("true");
  });
  it("accepts the implicit callback session without replaying tokens", async () => {
    const auth = makeAuth();
    auth.getSession.mockResolvedValue({ data: { session: { user: confirmedUser } }, error: null });
    expect(await complete(auth, "/pl/verify-email#access_token=test-only&type=signup")).toEqual({ status: "success" });
    expect(auth.verifyOtp).not.toHaveBeenCalled();
    expect(auth.exchangeCodeForSession).not.toHaveBeenCalled();
  });
  it("exchanges an unconsumed PKCE code", async () => {
    const auth = makeAuth();
    expect(await complete(auth, "/en/verify-email?code=test-only")).toEqual({ status: "success" });
    expect(auth.exchangeCodeForSession).toHaveBeenCalledWith("test-only");
  });
  it("does not replay a PKCE code already consumed by SDK initialization", async () => {
    const auth = makeAuth();
    auth.getSession.mockResolvedValue({ data: { session: { user: confirmedUser } }, error: null });
    expect(await complete(auth, "/nl/verify-email?code=test-only")).toEqual({ status: "success" });
    expect(auth.exchangeCodeForSession).not.toHaveBeenCalled();
  });
  it("shows pending for signup before the email link is clicked", async () => {
    const auth = makeAuth();
    auth.getUser.mockResolvedValue({ data: { user: null }, error: null });
    expect(await complete(auth, "/verify-email?email=test%40example.test")).toEqual({ status: "pending" });
    expect(sessionStorage.getItem("valorform_session_active")).toBeNull();
  });
  it("does not accept an unconfirmed user even when tokens are present", async () => {
    const auth = makeAuth();
    auth.getUser.mockResolvedValue({ data: { user: { id: "test-user" } }, error: null });
    expect((await complete(auth, "/verify-email#access_token=test-only")).status).toBe("error");
    expect(sessionStorage.getItem("valorform_session_active")).toBeNull();
  });
  it("reports expired links even when another user is signed in", async () => {
    const auth = makeAuth();
    expect(await complete(auth, "/verify-email#error=access_denied&error_description=Link+expired")).toEqual({ status: "error", message: "Link expired" });
    expect(auth.getUser).not.toHaveBeenCalled();
  });
  it("does not treat recovery tokens as signup verification", async () => {
    const auth = makeAuth();
    expect(await complete(auth, "/verify-email?token_hash=test-only&type=recovery")).toEqual({ status: "error" });
    expect(auth.verifyOtp).not.toHaveBeenCalled();
  });
  it.each(["en", "de", "pl", "nl"])("preserves %s in signup and resend links", (locale) => {
    window.history.replaceState({}, "", `/${locale}/login`);
    expect(verificationRedirectUrl()).toBe(`${window.location.origin}/${locale}/verify-email`);
  });
  it("identifies auth returns for session preservation and locale redirect protection", () => {
    expect(isAuthReturn("https://valorform.com/verify-email")).toBe(true);
    expect(isAuthReturn("https://valorform.com/#access_token=test-only")).toBe(true);
    expect(isAuthReturn("https://valorform.com/reset-password?code=test-only")).toBe(true);
    expect(isAuthReturn("https://valorform.com/de/services/nutrition")).toBe(false);
  });
});
