import { describe, expect, it } from "vitest";
import { localizedPath, localeFromCountry } from "@/lib/localeFromCountry";

describe("locale from visitor country", () => {
  it.each([
    ["DE", "de"],
    ["AT", "de"],
    ["CH", "de"],
    ["PL", "pl"],
    ["BE", "nl"],
    ["NL", "nl"],
    ["LU", "nl"],
    ["US", "en"],
    ["GB", "en"],
  ] as const)("maps %s to %s", (country, expectedLocale) => {
    expect(localeFromCountry(country)).toBe(expectedLocale);
  });

  it("normalizes country codes and preserves deep links", () => {
    expect(localeFromCountry(" pl ")).toBe("pl");
    expect(localizedPath("pl", "/services/vo2-max", "?ref=home", "#test"))
      .toBe("/pl/services/vo2-max?ref=home#test");
  });

  it("adds a locale prefix to the homepage", () => {
    expect(localizedPath("de", "/")).toBe("/de/");
  });
});
