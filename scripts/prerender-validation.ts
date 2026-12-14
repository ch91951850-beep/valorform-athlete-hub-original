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
  if (/name="robots"[^>]*content="[^"]*noindex/.test(html)) throw new Error(`${path}: noindex on public page`);
}

