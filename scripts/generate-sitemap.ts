/**
 * Generates public/sitemap.xml from the list of public, indexable routes.
 * Runs automatically before `vite dev` and `vite build` (predev/prebuild).
 *
 * Keep `entries` in sync with the <Route> list in src/App.tsx. Noindex
 * routes (auth, checkout, member/admin, transactional, QA) are excluded on
 * purpose — they are also blocked in public/robots.txt and via RouteNoindex.
 *
 * Only canonical, locale-prefixed URLs are listed. <lastmod> is the date of the
 * last saved change to the site's content (a blog post: its own files or its
 * publication date); without version history it falls back to the build date.
 * No <priority> or <changefreq>: search engines ignore both.
 */
import { execFileSync } from "child_process";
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
}

const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/;
function lastChange(...files: string[]): string | null {
  try {
    const day = execFileSync("git", ["log", "-1", "--format=%cs", "--", ...files], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
    return ISO_DAY.test(day) ? day : null;
  } catch {
    return null;
  }
}
const SITE_LASTMOD = lastChange("src", "index.html") ?? new Date().toISOString().slice(0, 10);
function lastmod(path: string): string {
  const post = /^\/blog\/([a-z0-9-]+)$/.exec(path)?.[1];
  if (!post) return SITE_LASTMOD;
  const dir = `src/content/blog/${post}`;
  const published = /^date:\s*"?([0-9-]{10})"?/m.exec(readFileSync(resolve(dir, "en.md"), "utf8"))?.[1];
  const day = lastChange(dir) ?? published ?? SITE_LASTMOD;
  return published && published > day ? published : day;
}

const entries: SitemapEntry[] = [
  { path: "/" },
  { path: "/personal-trainer-munich" },
  { path: "/view-plans" },
  { path: "/tools" },
  { path: "/tools/protein-calculator" },
  { path: "/tools/hydration-calculator" },
  { path: "/tools/sprint-speed-calculator" },
  { path: "/tools/training-load-calculator" },
  { path: "/tools/calorie-macro-calculator" },
  { path: "/tools/vo2-max-calculator" },
  { path: "/tools/heart-rate-zones-calculator" },
  { path: "/tools/one-rep-max-calculator" },
  { path: "/tools/bmi-calculator" },
  { path: "/tools/body-fat-calculator" },
  { path: "/benchmarks" },
  { path: "/benchmarks/10m-sprint-standards" },
  { path: "/benchmarks/30m-sprint-standards" },
  { path: "/benchmarks/505-agility-standards" },
  { path: "/benchmarks/vo2max-standards" },
  { path: "/benchmarks/yo-yo-test-standards" },
  { path: "/benchmarks/lactate-threshold-standards" },
  { path: "/benchmarks/vertical-jump-standards" },
  { path: "/benchmarks/broad-jump-standards" },
  { path: "/benchmarks/squat-strength-standards" },
  { path: "/benchmarks/bench-press-standards" },
  { path: "/benchmarks/body-fat-standards" },

  { path: "/areas-of-expertise" },
  { path: "/categories/normal-people" },
  { path: "/categories/athletic-training" },
  { path: "/categories/football-training" },
  { path: "/categories/elite-athletes" },
  { path: "/reviews" },
  { path: "/services/evaluation" },
  { path: "/services/fat-analysis" },
  { path: "/services/football-training" },
  { path: "/services/full-body-weight" },
  { path: "/services/gym-training" },
  { path: "/services/lactate-test" },
  { path: "/services/nutrition" },
  { path: "/services/performance-diagnostic" },
  { path: "/services/psychology" },
  { path: "/services/vo2-max" },
  { path: "/guides/vo2-max" },
  { path: "/leistungsdiagnostik-trudering" },
  { path: "/vo2max-test-riem" },
  { path: "/personal-trainer-muenchen-ost" },
  { path: "/athletiktraining-fussball" },
  { path: "/schnelligkeitstraining-fussball" },
  { path: "/personal-trainer-fussball-muenchen" },
  { path: "/about" },
  { path: "/contact" },
  { path: "/book" },
  { path: "/blog" },
  { path: "/sitemap" },

  ...listPublishedPosts().map((slug) => ({
    path: `/blog/${slug}`,
  })),
  { path: "/imprint" },
  { path: "/terms" },
  { path: "/cookies" },
  { path: "/privacy" },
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
      `    <lastmod>${lastmod(e.path)}</lastmod>`,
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
