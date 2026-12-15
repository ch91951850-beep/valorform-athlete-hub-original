// Decides whether a Stripe Checkout session may unlock a purchase.
// A session can be "completed" while the money has not arrived (declined or
// still-pending payment methods), so completion alone never counts as paid.

export interface CheckoutSessionLike {
  payment_status?: string | null;
  status?: string | null;
  livemode?: boolean | null;
}

export type PaidCheck = { ok: true } | { ok: false; reason: "not_paid" | "not_complete" | "wrong_mode" };

/** `liveKey` is true when the backend runs with a live Stripe key. */
export function checkPaidSession(session: CheckoutSessionLike, liveKey: boolean): PaidCheck {
  // Test-mode sessions (paid with Stripe's test card numbers) never count on a live site.
  if (liveKey && session.livemode !== true) return { ok: false, reason: "wrong_mode" };
  if (session.status !== "complete") return { ok: false, reason: "not_complete" };
  if (session.payment_status !== "paid") return { ok: false, reason: "not_paid" };
  return { ok: true };
}

export function isLiveStripeKey(key: string | undefined | null): boolean {
  return !!key && (key.startsWith("sk_live_") || key.startsWith("rk_live_"));
}
