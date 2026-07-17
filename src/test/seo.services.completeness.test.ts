/**
 * Build-blocking completeness check: every service slug rendered by
 * ServicePageSEO must have a localized title + description in EN, DE,
 * PL, and NL. Prevents mixed-language SERP snippets when a new
 * service page ships without translated metadata.
 */
import { describe, it, expect } from "vitest";
import en from "@/i18n/locales/en.json";
import de from "@/i18n/locales/de.json";
import pl from "@/i18n/locales/pl.json";
import nl from "@/i18n/locales/nl.json";

const SERVICE_SEO_KEYS = [
  "perfAssess",
  "fatAnalysis",
  "football",
  "fullBody",
  "gym",
  "lactate",
  "nutrition",
  "perfDiag",
  "psychology",
  "vo2max",
] as const;

const locales = { en, de, pl, nl } as Record<string, { seo: Record<string, { title?: string; description?: string }> }>;

describe("Service SEO completeness across locales", () => {
  for (const lang of ["en", "de", "pl", "nl"] as const) {
    for (const key of SERVICE_SEO_KEYS) {
      it(`${lang.toUpperCase()} seo.${key} exists with title + description`, () => {
        const entry = locales[lang].seo[key];
        expect(entry, `Missing seo.${key} in ${lang}.json`).toBeTruthy();
        expect(entry.title?.trim().length ?? 0).toBeGreaterThan(10);
        expect(entry.description?.trim().length ?? 0).toBeGreaterThan(20);
        expect(entry.title!.length, `${lang} seo.${key}.title exceeds 85 chars`).toBeLessThanOrEqual(85);
        expect(entry.description!.length, `${lang} seo.${key}.description exceeds 200 chars`).toBeLessThanOrEqual(200);
      });
    }
  }
});
