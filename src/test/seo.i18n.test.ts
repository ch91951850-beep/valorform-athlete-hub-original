/**
 * Verifies View All Plans + each assessment page has a translated
 * SEO title and meta description in DE / NL / PL — and that the
 * translation is not just the EN string copied over.
 */
import { describe, it, expect } from "vitest";
import en from "@/i18n/locales/en.json";
import de from "@/i18n/locales/de.json";
import nl from "@/i18n/locales/nl.json";
import pl from "@/i18n/locales/pl.json";

type SeoEntry = { title: string; description: string };
type SeoMap = Record<string, SeoEntry>;

const keys = [
  "viewPlans",
  "vo2max",
  "lactate",
  "perfDiag",
  "perfAssess",
  "fatAnalysis",
  "fullBody",
  "evaluation",
  "football",
  "gym",
  "nutrition",
  "psychology",
] as const;

const locales: Record<string, SeoMap> = {
  en: (en as { seo: SeoMap }).seo,
  de: (de as { seo: SeoMap }).seo,
  nl: (nl as { seo: SeoMap }).seo,
  pl: (pl as { seo: SeoMap }).seo,
};

describe("SEO i18n — View All Plans + assessment pages", () => {
  for (const lang of ["de", "nl", "pl"] as const) {
    for (const key of keys) {
      it(`${lang.toUpperCase()} seo.${key} has translated title + description`, () => {
        const enE = locales.en[key];
        const locE = locales[lang][key];
        expect(locE, `seo.${key} missing in ${lang}`).toBeTruthy();
        expect(locE.title?.length ?? 0).toBeGreaterThan(10);
        expect(locE.description?.length ?? 0).toBeGreaterThan(20);
        // Title and description must differ from English (proves it's translated, not copy-pasted).
        expect(locE.title).not.toBe(enE.title);
        expect(locE.description).not.toBe(enE.description);
        // Title length budget for SERPs.
        expect(locE.title.length, `${lang} seo.${key}.title too long`).toBeLessThanOrEqual(85);
        // Description length budget.
        expect(locE.description.length, `${lang} seo.${key}.description too long`).toBeLessThanOrEqual(200);
      });
    }
  }
});
