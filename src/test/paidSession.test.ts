import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { checkPaidSession, isLiveStripeKey } from "../../supabase/functions/_shared/paid-session";

const paid = { payment_status: "paid", status: "complete", livemode: true };

describe("a purchase is only recorded for money Stripe actually received", () => {
  it("accepts a completed, paid, live session", () => {
    expect(checkPaidSession(paid, true)).toEqual({ ok: true });
  });
  it("rejects a completed session whose payment has not arrived", () => {
    expect(checkPaidSession({ ...paid, payment_status: "unpaid" }, true)).toEqual({ ok: false, reason: "not_paid" });
    expect(checkPaidSession({ ...paid, payment_status: "no_payment_required" }, true)).toEqual({ ok: false, reason: "not_paid" });
  });
  it("rejects an open or expired session", () => {
    expect(checkPaidSession({ ...paid, status: "open" }, true)).toEqual({ ok: false, reason: "not_complete" });
    expect(checkPaidSession({ ...paid, status: "expired" }, true)).toEqual({ ok: false, reason: "not_complete" });
  });
  it("rejects test-card sessions when the site runs on a live key", () => {
    expect(checkPaidSession({ ...paid, livemode: false }, true)).toEqual({ ok: false, reason: "wrong_mode" });
    expect(isLiveStripeKey("sk_live_abc")).toBe(true);
    expect(isLiveStripeKey("sk_test_abc")).toBe(false);
  });
  it("the webhook applies the check before writing a purchase, and checkout asks the bank to confirm every card", () => {
    const hook = readFileSync("supabase/functions/stripe-webhook/index.ts", "utf8");
    const handler = hook.slice(hook.indexOf("async function handleCheckoutCompleted"));
    expect(handler.indexOf("checkPaidSession(")).toBeGreaterThan(-1);
    expect(handler.indexOf("checkPaidSession(")).toBeLessThan(handler.indexOf('.from("purchases")'));
    const pay = readFileSync("supabase/functions/create-payment/index.ts", "utf8");
    expect(pay).toContain('request_three_d_secure: "any"');
    expect(pay.match(/payment_method_options: CARD_VERIFICATION/g)).toHaveLength(2);
  });
});
