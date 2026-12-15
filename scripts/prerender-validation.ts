/** Pure output checks shared by the exporter and its regression tests. */
const SITE = "https://valorform.com";
export const MAX_PRERENDER_PAGES = 1000;

export function sitemapPaths(xml: string): string[] {
  const paths = [...new Set([...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => {
    const url = new URL(m[1]);
    if (url.origin !== SITE || url.search || url.hash) throw new Error(`Invalid sitemap URL: ${m[1]}`);
    return url.pathname;
  }))];
  if (!paths.length || paths.length > MAX_PRERENDER_PAGES) throw new Error("Prerender page limit exceeded or sitemap empty");
  return paths;
}

export function validatePage(html: string, path: string): void {
  const canonical = [...html.matchAll(/<link\b[^>]*rel="canonical"[^>]*href="([^"]+)"[^>]*>/g)];
  if (canonical.length !== 1 || canonical[0][1] !== `${SITE}${path}`) throw new Error(`${path}: incorrect canonical`);
  if ((html.match(/<h1[\s>]/g) || []).length !== 1) throw new Error(`${path}: expected one H1`);
  if (!/<title>[^<]+<\/title>/.test(html) || !/<meta[^>]*name="description"[^>]*content="[^"]+"/.test(html)) throw new Error(`${path}: missing metadata`);
  for (const lang of ["en", "de", "pl", "nl", "x-default"]) {
    if (!html.includes(`hreflang="${lang}"`)) throw new Error(`${path}: missing ${lang} alternate`);
  }
  if (html.includes('id="seo-fallback"') || /\u00ad|&#173;|&shy;/.test(html)) throw new Error(`${path}: hidden fallback or soft hyphens`);
  const title = decode(/<title>([^<]*)<\/title>/.exec(html)?.[1] ?? "");
  const description = decode(/<meta[^>]*name="description"[^>]*content="([^"]*)"/.exec(html)?.[1] ?? "");
  if (title.length > 60) throw new Error(`${path}: title longer than 60 characters (${title.length})`);
  if (description.length > 160) throw new Error(`${path}: description longer than 160 characters (${description.length})`);
  const unlabeled = (html.match(/<img\b[^>]*>/g) || []).filter((img) => !/\balt="[^"]+"/.test(img));
  if (unlabeled.length) throw new Error(`${path}: ${unlabeled.length} image(s) without alt text`);
  if (/name="robots"[^>]*content="[^"]*noindex/.test(html)) throw new Error(`${path}: noindex on public page`);
  if ((html.match(/<main[\s>]/g) || []).length !== 1) throw new Error(`${path}: expected one <main> landmark`);
  for (const key of ['property="og:image"', 'name="twitter:image"']) {
    const image = new RegExp(`<meta[^>]*${key}[^>]*content="([^"]+)"`).exec(html)?.[1] ?? "";
    if (!new RegExp(`^${SITE}/assets/og-${path.slice(1, 3)}-[\\w-]+\\.jpg$`).test(image)) throw new Error(`${path}: ${key} is not this language's 1200x630 preview image`);
  }
  if (path.length > 4 && !html.includes('"@type":"BreadcrumbList"')) throw new Error(`${path}: missing breadcrumb data`);
  if ((html.match(/"@type":\s*"LocalBusiness"/g) || []).length !== 1 || /"@type":\s*"Organization"/.test(html) || html.includes("#organization")) throw new Error(`${path}: business data must be one LocalBusiness entity`);
  if (/"@type":\s*"(AggregateRating|Review)"/.test(html)) throw new Error(`${path}: review ratings are not allowed in structured data`);
  // One URL style: pages have no trailing slash, language homepages are "/xx/".
  const links = [...html.matchAll(/<a\b[^>]*href="(\/[^"#?]*)/g)].map((m) => m[1]);
  const wrong = links.filter((href) => /^\/(en|de|pl|nl)$/.test(href) || (href.length > 4 && href.endsWith("/")));
  if (wrong.length) throw new Error(`${path}: links with the wrong URL style: ${[...new Set(wrong)].slice(0, 5).join(", ")}`);
}

/** Language homepages are "/xx/" everywhere, so links to them carry the slash too. */
export function normalizeHomeLinks(html: string): string {
  return html.replace(/(<a\b[^>]*href=")\/(en|de|pl|nl)(["#?])/g, "$1/$2/$3");
}

/** Marked gaps such as [DURATION] that the owner still has to fill in. */
export function openPlaceholders(html: string): string[] {
  const text = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<[^>]+>/g, " ");
  return [...new Set(text.match(/\[[A-Z][A-Z_]{2,}\]/g) || [])];
}


function decode(text: string): string {
  return text.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;|&#x27;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
}

/** Pages merged into another page; the old address forwards to the survivor in every language. */
export const RETIRED_PATHS: Record<string, string> = {
  "/normal-people": "/categories/normal-people",
  "/elite-athletes": "/categories/elite-athletes",
};

const LOCALES = ["en", "de", "pl", "nl"] as const;

/**
 * Old addresses and their replacement: every sitemap page without its language
 * prefix goes to the English page, and retired pages go to their survivor.
 * These are forwarding stubs, never second copies of a page.
 */
export function redirectMap(paths: string[]): Record<string, string> {
  const map: Record<string, string> = {};
  for (const path of paths) if (path.startsWith("/en/") && path !== "/en/") map[path.slice(3)] = path;
  for (const [from, to] of Object.entries(RETIRED_PATHS)) {
    map[from] = `/en${to}`;
    for (const locale of LOCALES) map[`/${locale}${from}`] = `/${locale}${to}`;
  }
  for (const from of Object.keys(map)) if (paths.includes(from)) throw new Error(`${from}: redirect would replace a real page`);
  return map;
}

/** The hosting cannot send a 301, so the stub forwards at once and names the target as canonical. */
export function redirectStub(target: string): string {
  if (!/^\/(en|de|pl|nl)\/[a-z0-9/_-]*$/i.test(target)) throw new Error(`Invalid redirect target: ${target}`);
  const lang = target.slice(1, 3);
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<title>Valorform</title>
<link rel="canonical" href="${SITE}${target}">
<script>location.replace(${JSON.stringify(target)} + location.search + location.hash);</script>
<meta http-equiv="refresh" content="0; url=${target}">
</head>
<body><a href="${target}">Valorform</a></body>
</html>
`;
}
