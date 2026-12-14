import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { localizedPath, preferredLocale } from "@/lib/locale";

describe("language for URLs without a language prefix", () => {
  it.each([
    [["de-DE", "en"], "de"],
    [["pl"], "pl"],
    [["nl-BE", "fr"], "nl"],
    [["fr-FR", "de-AT"], "de"],
    [["en-US"], "en"],
    [["fr-FR"], "en"],
    [[], "en"],
  ] as const)("browser languages %j open %s", (languages, expected) => {
    expect(preferredLocale(null, languages)).toBe(expected);
  });

  it("keeps the language the visitor chose earlier", () => {
    expect(preferredLocale("pl", ["de-DE"])).toBe("pl");
    expect(preferredLocale("xx", ["de-DE"])).toBe("de");
  });

  it("preserves deep links, query and hash", () => {
    expect(localizedPath("pl", "/services/vo2-max", "?ref=home", "#test")).toBe("/pl/services/vo2-max?ref=home#test");
    expect(localizedPath("de", "/")).toBe("/de/");
  });

  it("never sends the visitor's IP to a location service", () => {
    for (const file of ["src/main.tsx", "src/i18n/config.ts", "src/components/LanguageSwitcher.tsx"]) {
      expect(readFileSync(file, "utf8")).not.toMatch(/ipapi|ipinfo|geoip|ip-api/i);
    }
  });
});
