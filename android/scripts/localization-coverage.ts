/**
 * Localization coverage report for the local landing pages.
 *
 * Prints, per locale (EN / DE / PL / NL) and per page, which SEO fields are
 * present and validated: page title, meta description, OG/Twitter tags
 * (derived from title + description via <SEO>), breadcrumb labels and H1.
 *
 * Run: `bun run i18n:coverage`  (add `--json` for machine-readable output)
 */
import { readFileSync } from "fs";
import { resolve } from "path";

const LANGS = ["en", "de", "pl", "nl"] as const;

/** slug -> i18n key under localLanding.pages (mirrors LOCAL_PAGE_KEYS). */
const PAGES: Record<string, string> = {
  "leistungsdiagnostik-trudering": "truderingDiagnostics",
  "vo2max-test-riem": "vo2Riem",
  "personal-trainer-muenchen-ost": "trainerEast",
};

/** Field label -> resolver against the page + shared localLanding namespace. */
const FIELDS: { label: string; get: (page: any, shared: any) => unknown }[] = [
  { label: "title", get: (p) => p?.title },
  { label: "meta description", get: (p) => p?.description },
  { label: "og:title / twitter:title", get: (p) => p?.title },
  { label: "og:description / twitter:description", get: (p) => p?.description },
  { label: "h1", get: (p) => p?.h1 },
  { label: "intro", get: (p) => p?.intro },
  { label: "breadcrumb home", get: (_p, s) => s?.breadcrumbHome },
  { label: "breadcrumb aria-label", get: (_p, s) => s?.breadcrumbAria },
  { label: "breadcrumb location", get: (p) => p?.neighborhood },
  { label: "faq title", get: (_p, s) => s?.faqTitle },
  { label: "faq items", get: (p) => [1, 2, 3].every((i) => p?.[`faq${i}q`] && p?.[`faq${i}a`]) || undefined },
  { label: "cta labels", get: (_p, s) => (s?.ctaConsult && s?.ctaVo2 && s?.ctaLactate) || undefined },
];

const json = process.argv.includes("--json");
const report: Record<string, Record<string, Record<string, boolean>>> = {};
let missing = 0;

for (const lang of LANGS) {
  const dict = JSON.parse(readFileSync(resolve(`src/i18n/locales/${lang}.json`), "utf8"));
  const shared = dict.localLanding ?? {};
  report[lang] = {};
  for (const [slug, key] of Object.entries(PAGES)) {
    const page = shared.pages?.[key];
    const row: Record<string, boolean> = {};
    for (const f of FIELDS) {
      const ok = Boolean(f.get(page, shared));
      row[f.label] = ok;
      if (!ok) missing++;
    }
    report[lang][`/${slug}`] = row;
  }
}

if (json) {
  console.log(JSON.stringify({ missing, report }, null, 2));
} else {
  console.log("Localization coverage — local landing pages\n");
  for (const lang of LANGS) {
    console.log(`## ${lang.toUpperCase()}`);
    for (const [route, row] of Object.entries(report[lang])) {
      const total = Object.keys(row).length;
      const ok = Object.values(row).filter(Boolean).length;
      console.log(`  ${route}  ${ok}/${total} fields validated`);
      for (const [field, present] of Object.entries(row)) {
        console.log(`    ${present ? "✓" : "✗"} ${field}`);
      }
    }
    console.log("");
  }
  console.log(missing === 0 ? "✓ Full coverage across all locales." : `✗ ${missing} missing field(s).`);
}

process.exit(missing === 0 ? 0 : 1);
