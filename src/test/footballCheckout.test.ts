import { describe, expect, it } from "vitest";
import { FOOTBALL_SESSION_PRICES, resolveCartPrice } from "@/lib/stripePrices";
import { INTENDED_PRICE_AMOUNTS_EUR } from "@/lib/intendedPrices";

const sessions = [
  ["Solo", "solo", 65],
  ["Dual Force", "dual", 95],
  ["Elite Trio", "trio", 120],
  ["Striker Special", "striker", 85],
] as const;

describe("football single-session checkout and retry", () => {
  it.each(sessions)("recovers an older %s cart at its confirmed EUR price", (name, key, euros) => {
    const resolved = resolveCartPrice({
      id: `football-${name.replace(/\s+/g, "-")}-1-Session-1 Session`,
      category: "football",
      duration: "1 Session",
    });
    expect(resolved).toEqual({ priceId: FOOTBALL_SESSION_PRICES[key], mode: "payment" });
    expect(INTENDED_PRICE_AMOUNTS_EUR[resolved!.priceId].amount).toBe(euros * 100);
  });

  it.each(sessions)("resolves a newly added %s session", (name, key) => {
    expect(resolveCartPrice({ id: "new-session", category: "football", packType: name, duration: "1 Session" }))
      .toEqual({ priceId: FOOTBALL_SESSION_PRICES[key], mode: "payment" });
  });

  it.each(sessions)("recovers a stable %s service-page ID without translated names", (_name, key) => {
    expect(resolveCartPrice({ id: `football-session-${key}`, category: "football", duration: "Single Session" }))
      .toEqual({ priceId: FOOTBALL_SESSION_PRICES[key], mode: "payment" });
  });

  it.each(["5 Pack", "10 Pack", "20 Pack"])("never guesses a single-session price for an older %s", (duration) => {
    expect(resolveCartPrice({ id: `football-Solo-${duration}`, category: "football", duration })).toBeNull();
  });

  it("keeps explicit resolved prices and billing details unchanged", () => {
    const item = { id: "saved-plan", category: "elite", priceId: "saved-price", mode: "subscription" as const, monthsCount: 3 };
    expect(resolveCartPrice(item)).toEqual({ priceId: "saved-price", mode: "subscription", monthsCount: 3 });
  });

  it("does not guess prices for unknown football items", () => {
    expect(resolveCartPrice({ id: "football-unknown", category: "football", duration: "1 Session" })).toBeNull();
  });
});