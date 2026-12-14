/**
 * Generates public/sitemap.xml from the list of public, indexable routes.
 * Runs automatically before `vite dev` and `vite build` (predev/prebuild).
 *
 * Keep `entries` in sync with the <Route> list in src/App.tsx. Noindex
 * routes (auth, checkout, member/admin, transactional, QA) are excluded on
 * purpose — they are also blocked in public/robots.txt and via RouteNoindex.
 *
 * No <lastmod> is emitted: the project has no authoritative per-page
 * modification timestamp, and a build-time date would be misleading.
 */
import { writeFileSync, readdirSync, readFileSync, existsSync } from "fs";
import { resolve } from "path";

const BASE_URL = "https://valorform.com";

/**
 * Blog posts publish weekly: a post is live only once its frontmatter `date`
 * has arrived, so future-dated drafts stay out of the sitemap.
 */
function listPublishedPosts(): string[] {
  const dir = resolve("src/content/blog");
  if (!existsSync(dir)) return [];
  const today = new Date().toISOString().slice(0, 10);
  return readdirSync(dir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .filter((d) => {
      const en = resolve(dir, d.name, "en.md");
      if (!existsSync(en)) return false;
      const date = /^date:\s*"?([0-9-]{10})"?/m.exec(readFileSync(en, "utf8"))?.[1];
      return !date || date <= today;
    })
    .map((d) => d.name)
    .sort();
}

interface SitemapEntry {
  path: string;
  changefreq?: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
  priority?: string;
}

const entries: SitemapEntry[] = [
  { path: "/", changefreq: "weekly", priority: "1.0" },
  { path: "/personal-trainer-munich", changefreq: "monthly", priority: "0.95" },
  { path: "/view-plans", changefreq: "weekly", priority: "0.9" },
  { path: "/tools", changefreq: "weekly", priority: "0.85" },
  { path: "/tools/protein-calculator", changefreq: "monthly", priority: "0.8" },
  { path: "/tools/hydration-calculator", changefreq: "monthly", priority: "0.8" },
  { path: "/tools/sprint-speed-calculator", changefreq: "monthly", priority: "0.8" },
  { path: "/tools/training-load-calculator", changefreq: "monthly", priority: "0.8" },
  { path: "/tools/calorie-macro-calculator", changefreq: "monthly", priority: "0.8" },
  { path: "/tools/vo2-max-calculator", changefreq: "monthly", priority: "0.8" },
  { path: "/tools/heart-rate-zones-calculator", changefreq: "monthly", priority: "0.8" },
  { path: "/tools/one-rep-max-calculator", changefreq: "monthly", priority: "0.8" },
  { path: "/tools/bmi-calculator", changefreq: "monthly", priority: "0.8" },
  { path: "/tools/body-fat-calculator", changefreq: "monthly", priority: "0.8" },
  { path: "/benchmarks", changefreq: "monthly", priority: "0.8" },
  { path: "/benchmarks/10m-sprint-standards", changefreq: "monthly", priority: "0.7" },
  { path: "/benchmarks/30m-sprint-standards", changefreq: "monthly", priority: "0.7" },
  { path: "/benchmarks/505-agility-standards", changefreq: "monthly", priority: "0.7" },
  { path: "/benchmarks/vo2max-standards", changefreq: "monthly", priority: "0.7" },
  { path: "/benchmarks/yo-yo-test-standards", changefreq: "monthly", priority: "0.7" },
  { path: "/benchmarks/lactate-threshold-standards", changefreq: "monthly", priority: "0.7" },
  { path: "/benchmarks/vertical-jump-standards", changefreq: "monthly", priority: "0.7" },
  { path: "/benchmarks/broad-jump-standards", changefreq: "monthly", priority: "0.7" },
  { path: "/benchmarks/squat-strength-standards", changefreq: "monthly", priority: "0.7" },
  { path: "/benchmarks/bench-press-standards", changefreq: "monthly", priority: "0.7" },
  { path: "/benchmarks/body-fat-standards", changefreq: "monthly", priority: "0.7" },

  { path: "/areas-of-expertise", changefreq: "monthly", priority: "0.85" },
  { path: "/categories/normal-people", changefreq: "monthly", priority: "0.85" },
  { path: "/categories/athletic-training", changefreq: "monthly", priority: "0.85" },
  { path: "/categories/football-training", changefreq: "monthly", priority: "0.85" },
  { path: "/categories/elite-athletes", changefreq: "monthly", priority: "0.85" },
  { path: "/normal-people", changefreq: "monthly", priority: "0.8" },
  { path: "/elite-athletes", changefreq: "monthly", priority: "0.8" },
  { path: "/reviews", changefreq: "monthly", priority: "0.8" },
  { path: "/services/evaluation", changefreq: "monthly", priority: "0.8" },
  { path: "/services/fat-analysis", changefreq: "monthly", priority: "0.8" },
  { path: "/services/football-training", changefreq: "monthly", priority: "0.8" },
  { path: "/services/full-body-weight", changefreq: "monthly", priority: "0.8" },
  { path: "/services/gym-training", changefreq: "monthly", priority: "0.8" },
  { path: "/services/lactate-test", changefreq: "monthly", priority: "0.8" },
  { path: "/services/nutrition", changefreq: "monthly", priority: "0.8" },
  { path: "/services/performance-diagnostic", changefreq: "monthly", priority: "0.8" },
  { path: "/services/psychology", changefreq: "monthly", priority: "0.8" },
  { path: "/services/vo2-max", changefreq: "monthly", priority: "0.8" },
  { path: "/guides/vo2-max", changefreq: "monthly", priority: "0.75" },
  { path: "/leistungsdiagnostik-trudering", changefreq: "monthly", priority: "0.75" },
  { path: "/vo2max-test-riem", changefreq: "monthly", priority: "0.75" },
  { path: "/personal-trainer-muenchen-ost", changefreq: "monthly", priority: "0.75" },
  { path: "/blog", changefreq: "weekly", priority: "0.8" },
  { path: "/sitemap", changefreq: "weekly", priority: "0.5" },

  ...listPublishedPosts().map((slug) => ({
    path: `/blog/${slug}`,
    changefreq: "monthly" as const,
    priority: "0.7",
  })),
  { path: "/imprint", changefreq: "yearly", priority: "0.3" },
  { path: "/terms", changefreq: "yearly", priority: "0.3" },
  { path: "/cookies", changefreq: "yearly", priority: "0.3" },
  { path: "/privacy", changefreq: "yearly", priority: "0.3" },
];

/**
 * Locale-aware output: every route is emitted once per locale prefix
 * (/en, /de, /pl, /nl) with a full reciprocal hreflang set. The unprefixed URL
 * is the x-default (language auto-detection) and is not listed separately.
 */
const LOCALES = ["en", "de", "pl", "nl"] as const;

const localeUrl = (locale: string | null, path: string) =>
  locale && path === "/"
    ? `${BASE_URL}/${locale}/`
    : `${BASE_URL}${locale ? `/${locale}` : ""}${path === "/" ? "/" : path.replace(/\/+$/, "")}`;

function generateSitemap(list: SitemapEntry[]) {
  const urls = list.flatMap((e) =>
    LOCALES.map((locale) => {
    const loc = localeUrl(locale, e.path);
    return [
      `  <url>`,
      `    <loc>${loc}</loc>`,
      ...LOCALES.map(
        (l) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${localeUrl(l, e.path)}" />`,
      ),
      `    <xhtml:link rel="alternate" hreflang="x-default" href="${localeUrl("en", e.path)}" />`,
      e.changefreq ? `    <changefreq>${e.changefreq}</changefreq>` : null,
      e.priority ? `    <priority>${e.priority}</priority>` : null,
      `  </url>`,
    ]
      .filter(Boolean)
      .join("\n");
    }),
  );

  return [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">`,
    ...urls,
    `</urlset>`,
    ``,
  ].join("\n");
}


writeFileSync(resolve("public/sitemap.xml"), generateSitemap(entries));
console.log(`sitemap.xml written (${entries.length} entries)`);
