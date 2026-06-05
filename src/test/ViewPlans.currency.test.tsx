/**
 * Pure-logic test for the GBP↔USD currency conversion + label rendering
 * used on View Plans. Validates that:
 *   - GBP renders with "£" prefix and no conversion
 *   - USD renders with "$" prefix and the rate-converted value
 *   - The override only applies for English locales
 *   - Other locales keep their fixed currency (EUR for DE/NL, PLN for PL)
 */
import { describe, it, expect, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import i18n from "@/i18n/config";
import { useCurrencyFormat } from "@/hooks/useCurrencyFormat";
import { setCurrencyOverride } from "@/components/CurrencySelector";

const PRICE_POINTS_GBP = [20, 65, 110, 130, 175, 370, 620, 1200];

describe("View Plans currency rendering", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("EN + GBP: every price renders with the £ prefix", async () => {
    await i18n.changeLanguage("en");
    const { result } = renderHook(() => useCurrencyFormat());
    for (const p of PRICE_POINTS_GBP) {
      const label = result.current.formatPrice(p);
      expect(label.startsWith("£"), `expected £ prefix, got ${label}`).toBe(true);
      expect(label).toMatch(/^£[\d,]+$/);
    }
    expect(result.current.getCurrencySymbol()).toBe("£");
    expect(result.current.getCurrencyCode()).toBe("GBP");
  });

  it("EN + USD override: prices switch to $ with rate-converted values", async () => {
    await i18n.changeLanguage("en");
    act(() => {
      setCurrencyOverride("en", "USD");
      window.dispatchEvent(new Event("currency-change"));
    });
    const { result } = renderHook(() => useCurrencyFormat());
    const rate = result.current.getExchangeRate();
    expect(rate).toBeGreaterThan(1); // USD per GBP > 1
    expect(result.current.getCurrencySymbol()).toBe("$");
    expect(result.current.getCurrencyCode()).toBe("USD");

    for (const p of PRICE_POINTS_GBP) {
      const label = result.current.formatPrice(p);
      expect(label.startsWith("$"), `expected $ prefix, got ${label}`).toBe(true);
      // Numeric content should equal the rounded conversion
      const numeric = Number(label.replace(/[^\d]/g, ""));
      expect(numeric).toBe(Math.round(p * rate));
    }
  });

  it("DE locale: EUR symbol after the value, no override applied", async () => {
    setCurrencyOverride("en", "USD"); // EN override should not affect DE
    await i18n.changeLanguage("de");
    const { result } = renderHook(() => useCurrencyFormat());
    const label = result.current.formatPrice(100);
    expect(label.endsWith("€")).toBe(true);
    expect(result.current.getCurrencyCode()).toBe("EUR");
  });

  it("NL locale: EUR symbol after the value", async () => {
    await i18n.changeLanguage("nl");
    const { result } = renderHook(() => useCurrencyFormat());
    const label = result.current.formatPrice(100);
    expect(label.endsWith("€")).toBe(true);
    expect(result.current.getCurrencyCode()).toBe("EUR");
  });

  it("PL locale: zł symbol after the value", async () => {
    await i18n.changeLanguage("pl");
    const { result } = renderHook(() => useCurrencyFormat());
    const label = result.current.formatPrice(100);
    expect(label.endsWith("zł")).toBe(true);
    expect(result.current.getCurrencyCode()).toBe("PLN");
  });
});
