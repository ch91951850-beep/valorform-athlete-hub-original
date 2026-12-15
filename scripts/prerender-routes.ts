/** Export the real, visible React pages, not hidden crawler-only copy. */
import { readFileSync, writeFileSync, mkdirSync, readdirSync, statSync } from "node:fs";
import { resolve, dirname, join } from "node:path";
import { pathToFileURL } from "node:url";
import { preview } from "vite";
import puppeteer from "puppeteer-core";
import chromium from "@sparticuz/chromium";

import { sitemapPaths, validatePage, redirectMap, redirectStub, pageMeta, normalizeHomeLinks, tuneHead, linkProblems, openPlaceholders, MAX_PRERENDER_PAGES } from "./prerender-validation";
const SITE = "https://valorform.com";
const MAX_OUTPUT_FILES = 45000;
const MAX_OUTPUT_BYTES = 2.5 * 1024 ** 3;

function outputSize(dir: string): { files: number; bytes: number } {
  let files = 0, bytes = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) { const sub = outputSize(path); files += sub.files; bytes += sub.bytes; }
    else { files++; bytes += statSync(path).size; }
  }
  return { files, bytes };
}

// Plain JavaScript source run inside the page. It is a string on purpose: the build's
// TypeScript runner adds helper calls to named functions that do not exist in the browser.
const SEARCH_TEXT_SOURCE = String.raw`(function () {
  function clean(text) { return text.replace(/\u00ad/g, "").replace(/\s+/g, " ").trim(); }
  var main = document.querySelector("main");
  var sections = [["", []]];
  function visit(parent) {
    parent.childNodes.forEach(function (child) {
      if (child.nodeType === Node.TEXT_NODE) {
        var text = clean(child.textContent || "");
        var body = sections[sections.length - 1][1];
        if (text && body[body.length - 1] !== text) body.push(text);
      } else if (child.nodeType === Node.ELEMENT_NODE) {
        var tag = child.tagName.toUpperCase();
        if (/^(SCRIPT|STYLE|SVG|NOSCRIPT|TEMPLATE|H1)$/.test(tag)) return;
        if (/^H[2-4]$/.test(tag)) {
          var heading = clean(child.textContent || "");
          if (heading) sections.push([heading, []]);
        } else visit(child);
      }
    });
  }
  visit(main || document.body);
  var h1 = document.querySelector("#root h1");
  var meta = document.querySelector('meta[name="description"]');
  return {
    t: clean((h1 && h1.textContent) || document.title),
    d: clean((meta && meta.getAttribute("content")) || ""),
    s: sections.map(function (x) { return [x[0], x[1].join(" ")]; }).filter(function (x) { return x[0] || x[1]; }),
  };
})()`;

async function main() {
  const dist = resolve(process.env.PRERENDER_DIST || "dist");
  const paths = sitemapPaths(readFileSync(join(dist, "sitemap.xml"), "utf8"));
  const redirects = redirectMap(paths);
  const aliasCount = Object.keys(redirects).length;
  if (paths.length + aliasCount + 1 > MAX_PRERENDER_PAGES) throw new Error("Total page and alias limit exceeded");
  // All pages are captured before any files are written, so the preview always serves the clean SPA shell.
  const server = await preview({ configFile: false, root: process.cwd(), build: { outDir: dist }, preview: { host: "127.0.0.1", port: 4179, strictPort: true } });
  let browser: Awaited<ReturnType<typeof puppeteer.launch>> | undefined;
  try {
    browser = await puppeteer.launch({ executablePath: process.env.PRERENDER_CHROME || await chromium.executablePath(), args: chromium.args, headless: true });
    const assetNames = readdirSync(join(dist, "assets"));
    const pages: Array<[string, string]> = [];
    const failures: string[] = [];
    const placeholders: Record<string, string[]> = {};
    const searchIndex: Record<string, Array<{ p: string; t: string; d: string; s: Array<[string, string]> }>> = {};
    for (const path of paths) {
      const page = await browser.newPage();
      await page.setViewport({ width: 1280, height: 1800 });
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(String(e)));
      // Export anonymous public content only. Never make backend, analytics or external-service calls.
      await page.setRequestInterception(true);
      page.on("request", (request) => {
        const url = new URL(request.url());
        if (url.origin !== "http://127.0.0.1:4179" || ["media", "image", "font"].includes(request.resourceType())) void request.abort();
        else void request.continue();
      });
      await page.evaluateOnNewDocument(() => {
        localStorage.clear(); sessionStorage.clear();
        localStorage.setItem("valorform_cookie_consent", JSON.stringify({ essential: true, analytics: false, marketing: false }));
        // Prerender anonymous pages without transient welcome dialogs or animation-delayed content.
        Object.defineProperty(window, "__VALORFORM_PRERENDER__", { value: true });
      });
      await page.goto(`http://127.0.0.1:4179${path}`, { waitUntil: "domcontentloaded" });
      await page.waitForFunction((expected) => document.querySelector("#root h1") && document.querySelector('link[rel="canonical"]')?.getAttribute("href") === expected, { timeout: 20000 }, `${SITE}${path}`);
      // Sections that download after first paint (contact form) must be in the exported page too.
      await page.waitForNetworkIdle({ idleTime: 200, timeout: 15000 });
      if (errors.length) throw new Error(`${path}: ${errors.join("; ")}`);
      // Site search reads the same visible text: page heading, description and each section under its heading.
      const searchEntry = await page.evaluate(SEARCH_TEXT_SOURCE) as { t: string; d: string; s: Array<[string, string]> };
      const [, lang, rest] = path.match(/^\/([a-z]{2})(\/.*)?$/) ?? [];
      if (lang) (searchIndex[lang] ??= []).push({ p: rest && rest !== "/" ? rest : "/", ...searchEntry });
      const rawHtml = await page.evaluate(() => {
        // Remove transient portals and keep the same visible content for people and crawlers.
        document.querySelectorAll('[role="dialog"], [data-radix-portal], #lcp-hero').forEach((node) => node.remove());
        document.querySelectorAll('meta[property="og:locale:alternate"]').forEach((node) => node.remove());
        const seen = new Set<string>();
        document.head.querySelectorAll("meta[name], meta[property], link[rel=canonical], title").forEach((node) => {
          const key = node.tagName + (node.getAttribute("name") || node.getAttribute("property") || node.getAttribute("rel") || "");
          if (seen.has(key)) node.remove(); else seen.add(key);
        });
        // CSS is essential for non-JS visitors: do not rely on onload to enable it.
        document.querySelectorAll('link[rel="preload"][as="style"]').forEach((node) => { node.setAttribute("rel", "stylesheet"); node.removeAttribute("as"); node.removeAttribute("onload"); });
        document.querySelectorAll('[style*="opacity: 0"]').forEach((node) => { (node as HTMLElement).style.opacity = "1"; });
        const style = document.createElement("style");
        style.textContent = "@media (scripting: none) { .animate-in { animation: none !important; opacity: 1 !important; } }";
        document.head.appendChild(style);
        return "<!doctype html>\n" + document.documentElement.outerHTML;
      });
      const html = tuneHead(normalizeHomeLinks(rawHtml), path, assetNames);
      for (const gap of openPlaceholders(html)) (placeholders[gap] ??= []).push(path);
      try { validatePage(html, path); } catch (error) { failures.push(String((error as Error).message)); }
      pages.push([path, html]);
      await page.close();
      if (pages.length % 25 === 0) console.log(`[prerender] captured ${pages.length}/${paths.length}`);
    }
    const realPaths = new Set(paths);
    for (const [path, html] of pages) failures.push(...linkProblems(html, path, realPaths, redirects));
    const rootPage = await browser.newPage();
    await rootPage.setViewport({ width: 1280, height: 1800 });
    await rootPage.setRequestInterception(true);
    rootPage.on("request", (request) => {
      const url = new URL(request.url());
      if (url.origin !== "http://127.0.0.1:4179" || ["media", "image", "font"].includes(request.resourceType())) void request.abort();
      else void request.continue();
    });
    await rootPage.goto("http://127.0.0.1:4179/", { waitUntil: "domcontentloaded" });
    await rootPage.waitForFunction((expected) => document.querySelector("#root h1") && document.querySelector('link[rel="canonical"]')?.getAttribute("href") === expected, { timeout: 20000 }, `${SITE}/`);
    const rootHtml = await rootPage.evaluate(`(function () {
      document.querySelectorAll('link[rel="preload"][as="style"]').forEach(function (node) { node.setAttribute("rel", "stylesheet"); node.removeAttribute("as"); node.removeAttribute("onload"); });
      return "<!doctype html>\\n" + document.documentElement.outerHTML;
    })()`) as string;
    await rootPage.close();
    if (failures.length) throw new Error(`${failures.length} page(s) failed checks:\n${failures.slice(0, 60).join("\n")}`);
    for (const [path, html] of pages) {
      const file = join(dist, path.replace(/^\//, ""), "index.html");
      mkdirSync(dirname(file), { recursive: true }); writeFileSync(file, html);
    }
    // One search file per language; SEARCH_INDEX_SYNC=1 also refreshes the copy the dev server uses.
    const searchDirs = [join(dist, "search-index"), ...(process.env.SEARCH_INDEX_SYNC ? [resolve("public/search-index")] : [])];
    for (const dir of searchDirs) {
      mkdirSync(dir, { recursive: true });
      for (const [lang, entries] of Object.entries(searchIndex)) writeFileSync(join(dir, `${lang}.json`), JSON.stringify(entries));
    }
    // Old addresses forward to their one real page instead of duplicating it.
    const exported = new Map<string, string>(pages);
    for (const [from, to] of Object.entries(redirects)) {
      const file = join(dist, from.replace(/^\//, ""), "index.html");
      const targetHtml = exported.get(to);
      if (!targetHtml) throw new Error(`${from}: forwards to ${to}, which is not an exported page`);
      const meta = pageMeta(targetHtml);
      if (!meta.title || !meta.description) throw new Error(`${from}: target ${to} has no title or description`);
      mkdirSync(dirname(file), { recursive: true }); writeFileSync(file, redirectStub(to, meta));
    }
    // The bare address is its own page: a language choice that never forwards by itself.
    // The same file is the app shell for addresses that are not exported (account pages),
    // so the choice is cleared there before anything is shown.
    if (!/<h1[\s>]/.test(rootHtml) || !rootHtml.includes(`<link rel="canonical" href="${SITE}/">`)) throw new Error("/: language choice page is incomplete");
    for (const locale of ["en", "de", "pl", "nl"]) if (!rootHtml.includes(`href="/${locale}/"`)) throw new Error(`/: missing link to /${locale}/`);
    if (/http-equiv="refresh"/i.test(rootHtml)) throw new Error("/: must not forward automatically");
    writeFileSync(join(dist, "index.html"), tuneHead(rootHtml, "/", []).replace(/(<div id="root">[\s\S]*?)(<script type="module")/, `$1<script>if(location.pathname!=="/")document.getElementById("root").innerHTML="";</script>$2`));
    const size = outputSize(dist);
    if (size.files > MAX_OUTPUT_FILES || size.bytes > MAX_OUTPUT_BYTES) throw new Error("Publish output limit exceeded");
    for (const [gap, where] of Object.entries(placeholders)) console.warn(`[prerender] OPEN PLACEHOLDER ${gap} on ${where.length} page(s), e.g. ${where.slice(0, 3).join(", ")}`);
    console.log(`[prerender] PASS: ${pages.length} localized pages + ${aliasCount} forwarding stubs, ${size.files} files, ${(size.bytes / 1024 ** 2).toFixed(1)} MiB.`);
  } finally {
    await browser?.close();
    await new Promise<void>((done, reject) => server.httpServer.close((e) => e ? reject(e) : done()));
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) await main();
