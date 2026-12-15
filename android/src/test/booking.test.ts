import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { BOOKING_OFFERS, OTHER_SERVICES, freeSlots, slotsForDay } from "@/lib/booking";
import { INTENDED_PRICE_AMOUNTS_EUR } from "@/lib/intendedPrices";

describe("bookable start times follow the opening hours", () => {
  it("Monday to Friday: full hours from 07:00, the last an hour before closing at 21:00", () => {
    for (const day of ["2027-03-01", "2027-03-02", "2027-03-03", "2027-03-04", "2027-03-05"]) {
      const slots = slotsForDay(day);
      expect(slots[0]).toBe("07:00");
      expect(slots[slots.length - 1]).toBe("20:00");
      expect(slots).toHaveLength(14);
    }
  });

  it("Saturday: 08:00 to the last start at 15:00", () => {
    const slots = slotsForDay("2027-03-06");
    expect(slots[0]).toBe("08:00");
    expect(slots[slots.length - 1]).toBe("15:00");
  });

  it("Sunday has no appointments", () => {
    expect(slotsForDay("2027-03-07")).toEqual([]);
  });

  it("a taken time is not offered", () => {
    const noon = new Date("2027-01-01T12:00:00Z");
    expect(freeSlots("2027-03-01", ["10:00"], noon)).not.toContain("10:00");
    expect(freeSlots("2027-03-01", ["10:00"], noon)).toContain("11:00");
  });

  it("times that have passed in Munich are not offered", () => {
    // 09:30 UTC on a winter Monday is 10:30 in Munich.
    const now = new Date("2027-03-01T09:30:00Z");
    const slots = freeSlots("2027-03-01", [], now);
    expect(slots[0]).toBe("11:00");
    expect(freeSlots("2027-02-26", [], now)).toEqual([]);
  });
});

describe("online booking offers", () => {
  const server = readFileSync(resolve(process.cwd(), "supabase/functions/_shared/booking-offers.ts"), "utf8");
  const serverOffers = [...server.matchAll(/"([a-z-]+)":\s*\{ sessionType: "([a-z_]+)",\s*priceId: "(price_\w+)"/g)].map((m) => ({ key: m[1], priceId: m[3] }));

  it("the page and the server offer the same things at the same price ids", () => {
    expect(serverOffers.length).toBeGreaterThan(0);
    expect(BOOKING_OFFERS.map((o) => ({ key: o.key, priceId: o.priceId })).sort((a, b) => a.key.localeCompare(b.key)))
      .toEqual(serverOffers.sort((a, b) => a.key.localeCompare(b.key)));
  });

  it("the price shown equals the amount the payment page charges", () => {
    for (const offer of BOOKING_OFFERS) expect(INTENDED_PRICE_AMOUNTS_EUR[offer.priceId]?.amount, offer.key).toBe(offer.eur * 100);
  });

  it("every one of the ten services is either bookable or listed as not yet bookable", () => {
    const titles = new Set([...BOOKING_OFFERS.map((o) => o.titleKey), ...OTHER_SERVICES.map((o) => o.titleKey)]);
    expect(titles.size).toBe(10);
  });

  it("a booking is charged the same payment fee as the cart checkout", () => {
    const cart = readFileSync(resolve(process.cwd(), "supabase/functions/create-payment/index.ts"), "utf8");
    const booking = readFileSync(resolve(process.cwd(), "supabase/functions/_shared/processing-fee.ts"), "utf8");
    for (const name of ["FEE_PCT", "FEE_FIXED_CENTS", "FEE_MIN_SUBTOTAL_CENTS"]) {
      const value = (source: string) => new RegExp(`const ${name} = ([\\d.]+)`).exec(source)?.[1];
      expect(value(cart), name).toBeDefined();
      expect(value(booking), name).toBe(value(cart));
    }
  });
});
