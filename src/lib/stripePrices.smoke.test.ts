// Smoke tests: every plan & service resolves to a valid Stripe price ID with correct billing mode.
import { describe, it, expect } from "vitest";
import { resolvePlan, ONE_TIME_PLAN_PRICES_FOR_TEST, SUBSCRIPTION_PRICES_FOR_TEST } from "./stripePricesTestExports";
import { SERVICE_PRICES, FOOTBALL_SESSION_PRICES, getStripePriceId, durationToMonths } from "@/lib/stripePrices";

const PRICE_RE = /^price_[A-Za-z0-9]+$/;

describe("stripePrices smoke", () => {
  const categories = ["fitness", "elite", "football", "premium"] as const;
  const packs = ["1-Pack", "2-Pack", "3-Pack"] as const;

  it("every 1-Month plan resolves to a one-time price", () => {
    for (const c of categories) {
      for (const p of packs) {
        const r = resolvePlan(c, p, "1 Month");
        expect(r, `${c} ${p} 1 Month`).not.toBeNull();
        expect(r!.priceId).toMatch(PRICE_RE);
        expect(r!.mode).toBe("payment");
      }
    }
  });

  it("every 3/6/12-Month plan resolves to a recurring subscription", () => {
    for (const c of categories) {
      for (const p of packs) {
        for (const months of [3, 6, 12]) {
          const r = resolvePlan(c, p, `${months} Months`);
          expect(r, `${c} ${p} ${months}mo`).not.toBeNull();
          expect(r!.priceId).toMatch(PRICE_RE);
          expect(r!.mode).toBe("subscription");
          expect(r!.monthsCount).toBe(months);
        }
      }
    }
  });

  it("individual services resolve where supported", () => {
    expect(SERVICE_PRICES["fat-analysis"]).toMatch(PRICE_RE);
    expect(SERVICE_PRICES["body-weight-test"]).toMatch(PRICE_RE);
    const fat = resolvePlan("service", "Fat Analysis", "");
    const bw  = resolvePlan("service", "Body Composition", "");
    expect(fat?.priceId).toMatch(PRICE_RE);
    expect(bw?.priceId).toMatch(PRICE_RE);
  });

  it("football session packs resolve to one-time prices", () => {
    expect(resolvePlan("football", "Solo Striker", "1 session")?.priceId).toBe(FOOTBALL_SESSION_PRICES.solo);
    expect(resolvePlan("football", "Dual Force", "")?.priceId).toBe(FOOTBALL_SESSION_PRICES.dual);
    expect(resolvePlan("football", "Trio Squad", "")?.priceId).toBe(FOOTBALL_SESSION_PRICES.trio);
    expect(resolvePlan("football", "Striker Special", "")?.priceId).toBe(FOOTBALL_SESSION_PRICES.striker);
  });

  it("all price IDs are unique across catalog", () => {
    const ids: string[] = [];
    for (const c of categories) {
      for (const p of packs) {
        ids.push(resolvePlan(c, p, "1 Month")!.priceId);
        ids.push(resolvePlan(c, p, "3 Months")!.priceId);
        ids.push(resolvePlan(c, p, "6 Months")!.priceId);
        ids.push(resolvePlan(c, p, "12 Months")!.priceId);
      }
    }
    ids.push(SERVICE_PRICES["fat-analysis"]);
    ids.push(SERVICE_PRICES["body-weight-test"]);
    ids.push(...Object.values(FOOTBALL_SESSION_PRICES));
    const unique = new Set(ids);
    expect(unique.size).toBe(ids.length);
  });

  it("durationToMonths supports EN/DE/PL/NL", () => {
    expect(durationToMonths("1 Month")).toBe(1);
    expect(durationToMonths("3 Months")).toBe(3);
    expect(durationToMonths("6 Months")).toBe(6);
    expect(durationToMonths("12 Months")).toBe(12);
    expect(durationToMonths("1 Monat")).toBe(1);
    expect(durationToMonths("3 Monate")).toBe(3);
    expect(durationToMonths("3 miesiące")).toBe(3);
    expect(durationToMonths("6 maanden")).toBe(6);
  });

  it("getStripePriceId back-compat returns the same id", () => {
    const r = resolvePlan("fitness", "2-Pack", "6 Months");
    expect(getStripePriceId("fitness", "2-Pack", "6 Months")).toBe(r!.priceId);
  });
});
