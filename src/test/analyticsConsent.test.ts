import { describe, expect, it } from "vitest";
import { hasAnalyticsConsent } from "@/lib/analyticsConsent";

describe("analytics consent", () => {
  it("only enables analytics when the stored preference explicitly opts in", () => {
    expect(hasAnalyticsConsent({ getItem: () => JSON.stringify({ analytics: true }) })).toBe(true);
    expect(hasAnalyticsConsent({ getItem: () => JSON.stringify({ analytics: false }) })).toBe(false);
    expect(hasAnalyticsConsent({ getItem: () => null })).toBe(false);
    expect(hasAnalyticsConsent({ getItem: () => "invalid" })).toBe(false);
  });
});
