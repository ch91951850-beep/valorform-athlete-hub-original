/**
 * Structural test: every Stripe price ID we map for plans, services and
 * football sessions MUST have an intended EUR amount registered in
 * INTENDED_PRICE_AMOUNTS_EUR. This is what the admin /admin/price-audit
 * page checks live against Stripe — if a new price ID is added in
 * stripePrices.ts without an intended amount entry, the audit can't
 * detect a mismatch, so we fail at test time.
 */
import { describe, it, expect } from "vitest";
import {
  SERVICE_PRICES,
  FOOTBALL_SESSION_PRICES,
  getCatalogItems,
} from "@/lib/stripePrices";
import { INTENDED_PRICE_AMOUNTS_EUR } from "@/lib/intendedPrices";

describe("Stripe price mapping coverage", () => {
  it("every individual service price has an intended EUR amount", () => {
    for (const [name, id] of Object.entries(SERVICE_PRICES)) {
      expect(INTENDED_PRICE_AMOUNTS_EUR[id], `${name} (${id})`).toBeDefined();
      expect(INTENDED_PRICE_AMOUNTS_EUR[id]!.amount).toBeGreaterThan(0);
    }
  });

  it("every football session price has an intended EUR amount", () => {
    for (const [name, id] of Object.entries(FOOTBALL_SESSION_PRICES)) {
      expect(INTENDED_PRICE_AMOUNTS_EUR[id], `${name} (${id})`).toBeDefined();
    }
  });

  it("Evaluation maps to the €69 price ID", () => {
    const id = SERVICE_PRICES["evaluation"];
    expect(id).toBe("price_1TjasLC9xg1C8LDYPJx21cPP");
    expect(INTENDED_PRICE_AMOUNTS_EUR[id]!.amount).toBe(6900);
  });

  it("every one-off (payment-mode) catalog item is registered for audit", () => {
    const items = getCatalogItems().filter((i) => i.mode === "payment");
    for (const item of items) {
      expect(
        INTENDED_PRICE_AMOUNTS_EUR[item.priceId],
        `${item.group} ${item.label} (${item.priceId})`,
      ).toBeDefined();
    }
  });
});
