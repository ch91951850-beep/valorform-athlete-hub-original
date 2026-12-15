import { describe, it, expect } from "vitest";
import { ALL_CURRENCIES, LOCALE_CURRENCY_CODES, FLAG_SPRITE, currencyInfo, formatCurrencyAmount } from "@/lib/currencies";

describe("currency list", () => {
  it("offers each currency once, with a symbol, a flag position and a usable rate", () => {
    const codes = ALL_CURRENCIES.map((c) => c.code);
    expect(new Set(codes).size).toBe(codes.length);
    expect(codes.length).toBeGreaterThan(140);
    for (const c of ALL_CURRENCIES) {
      expect(c.code).toMatch(/^[A-Z]{3}$/);
      expect(c.symbol.length).toBeGreaterThan(0);
      expect(c.fallbackRate).toBeGreaterThan(0);
      expect(c.flagIndex).toBeLessThan(FLAG_SPRITE.cols * FLAG_SPRITE.rows);
    }
    expect(currencyInfo("EUR")?.fallbackRate).toBe(1);
  });

  it("does not list the euro first-hand in English; it sits behind Other currency", () => {
    expect(LOCALE_CURRENCY_CODES.en).toEqual(["GBP", "USD"]);
    expect(currencyInfo("EUR")).toBeDefined();
  });

  it("keeps every short-list currency in the full list", () => {
    for (const codes of Object.values(LOCALE_CURRENCY_CODES)) for (const code of codes) expect(currencyInfo(code)).toBeDefined();
  });

  it("formats amounts with the currency's own symbol", () => {
    expect(formatCurrencyAmount(77, "EUR")).toBe("77 €");
    expect(formatCurrencyAmount(315, "PLN")).toBe("315 zł");
    expect(formatCurrencyAmount(65, "GBP")).toBe("£65");
    expect(formatCurrencyAmount(1200, "USD")).toBe("$1,200");
    expect(formatCurrencyAmount(12000, "JPY", "en")).toBe("¥12,000");
    expect(formatCurrencyAmount(765, "SEK", "en")).toBe("kr\u00a0765");
  });
});
