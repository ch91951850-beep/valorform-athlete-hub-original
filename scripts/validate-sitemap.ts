/**
 * Validates public/sitemap.xml and public/robots.txt before a deploy.
 *
 * Checks:
 *  - sitemap is well-formed XML with a <urlset> root and at least one <url>
 *  - every <loc> is an absolute https URL on the project domain, unique,
 *    and free of query strings / fragments
 *  - every entry carries the full locale-aware hreflang set (en/de/pl/nl/x-default)
 *    and each alternate is reciprocal (points back at the same <loc>)
 *  - no URL listed in the sitemap is blocked by robots.txt
 *  - robots.txt allows crawling and advertises the sitemap
 *
 * Run: `bun run sitemap:validate`
 */
import { readFileSync } from "fs";
import { resolve } from "path";

const BASE_URL = "https://valorform.com";
const REQUIRED_HREFLANGS = ["en", "de", "pl", "nl", "x-default"];

const errors: string[] = [];
const fail = (m: string) => errors.push(m);

const xml = readFileSync(resolve("public/sitemap.xml"), "utf8");
const robots = readFileSync(resolve("public/robots.txt"), "utf8");

// --- sitemap ---------------------------------------------------------------
if (!xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')) fail("sitemap.xml is missing the XML declaration");
if (!/<urlset[\s>]/.test(xml) || !xml.trimEnd().endsWith("</urlset>")) fail("sitemap.xml has no <urlset> root element");

// Crude well-formedness guard: tags must balance.
for (const tag of ["url", "loc", "urlset"]) {
  const open = (xml.match(new RegExp(`<${tag}[\\s>]`, "g")) ?? []).length;
  const close = (xml.match(new RegExp(`</${tag}>`, "g")) ?? []).length;
  if (open !== close) fail(`sitemap.xml has unbalanced <${tag}> tags (${open} open / ${close} close)`);
}

const blocks = [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((m) => m[1]);
if (blocks.length === 0) fail("sitemap.xml contains no <url> entries");

const seen = new Set<string>();
const locs: string[] = [];

for (const block of blocks) {
  const loc = /<loc>(.*?)<\/loc>/.exec(block)?.[1];
  if (!loc) {
    fail("a <url> entry has no <loc>");
    continue;
  }
  locs.push(loc);
  if (!loc.startsWith(`${BASE_URL}/`) && loc !== `${BASE_URL}/`) fail(`<loc> is not on ${BASE_URL}: ${loc}`);
  if (loc.includes("?") || loc.includes("#")) fail(`<loc> must not contain a query or fragment: ${loc}`);
  if (seen.has(loc)) fail(`duplicate <loc>: ${loc}`);
  seen.add(loc);

  const lastmod = /<lastmod>(.*?)<\/lastmod>/.exec(block)?.[1];
  if (!lastmod || !/^\d{4}-\d{2}-\d{2}$/.test(lastmod) || lastmod > new Date().toISOString().slice(0, 10)) fail(`${loc} has no valid <lastmod>`);
  if (/<priority>|<changefreq>/.test(block)) fail(`${loc} still carries <priority> or <changefreq>`);
  if (!/^https:\/\/valorform\.com\/(en|de|pl|nl)\//.test(loc)) fail(`${loc} is not a canonical language URL`);
  if (loc.length > "https://valorform.com/xx/".length && loc.endsWith("/")) fail(`${loc} uses a trailing slash`);

  const alts = [...block.matchAll(/<xhtml:link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)];
  const langs = alts.map((a) => a[1]);
  for (const required of REQUIRED_HREFLANGS) {
    if (!langs.includes(required)) fail(`${loc} is missing hreflang="${required}"`);
  }
  // Locale-prefixed scheme: alternates point at the sibling locale URLs and the
  // entry must annotate itself (self-reference) to stay reciprocal.
  const remainingPath = loc.replace(new RegExp(`^${BASE_URL}(/(en|de|pl|nl))?`), "") || "";
  const path = remainingPath === "/" ? "" : remainingPath;
  for (const [, lang, href] of alts) {
    const expected = lang === "x-default"
      ? `${BASE_URL}/en${path || "/"}`
      : `${BASE_URL}/${lang}${path || "/"}`;
    if (href !== expected) fail(`${loc} has hreflang="${lang}" pointing at ${href} (expected ${expected})`);
  }
  if (!alts.some(([, , href]) => href === loc)) fail(`${loc} does not self-reference in its hreflang set`);
}

// --- robots ----------------------------------------------------------------
if (!/^User-agent:\s*\*/m.test(robots)) fail("robots.txt has no wildcard User-agent block");
if (/^\s*Disallow:\s*\/\s*$/m.test(robots)) fail("robots.txt blocks the entire site (Disallow: /)");
if (!robots.includes(`Sitemap: ${BASE_URL}/sitemap.xml`)) fail("robots.txt does not advertise the sitemap");

const disallows = [...robots.matchAll(/^Disallow:\s*(\S+)\s*$/gm)].map((m) => m[1]).filter((p) => p !== "/");
for (const loc of locs) {
  const path = loc.slice(BASE_URL.length) || "/";
  const hit = disallows.find((d) => path === d || path.startsWith(d.endsWith("/") ? d : `${d}/`));
  if (hit) fail(`${path} is in the sitemap but blocked by robots.txt rule "Disallow: ${hit}"`);
}

// --- report ----------------------------------------------------------------
console.log(`\nsitemap + robots validation — ${locs.length} URLs, ${REQUIRED_HREFLANGS.length} hreflang annotations each\n`);
if (errors.length === 0) {
  console.log("PASS: sitemap.xml and robots.txt are valid and locale-aware.");
} else {
  for (const e of errors) console.log(`  ✗ ${e}`);
  console.error(`\nFAIL: ${errors.length} sitemap/robots problems.`);
  process.exit(1);
}
