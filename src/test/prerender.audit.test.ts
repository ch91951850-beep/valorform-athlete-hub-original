import { describe, expect, it } from "vitest";
import { FOOTBALL_SESSION_EUR } from "@/lib/stripePrices";
import { readFileSync } from "node:fs";
import { sitemapPaths, validatePage, redirectMap, redirectStub, normalizeHomeLinks, openPlaceholders, MAX_PRERENDER_PAGES } from "../../scripts/prerender-validation";
import { saveCookiePreferences } from "@/lib/cookiePreferences";

const page = (path: string) => { const og = `https://valorform.com/assets/og-${path.slice(1, 3)}-AbC_1-x.jpg`; return `<html><head><title>Test</title><meta name="description" content="Description"><meta property="og:image" content="${og}"><meta name="twitter:image" content="${og}"><script type="application/ld+json">{"@type": "LocalBusiness"}</script><script type="application/ld+json">{"@type":"BreadcrumbList"}</script><link rel="canonical" href="https://valorform.com${path}">${["en", "de", "pl", "nl", "x-default"].map((lang) => `<link hreflang="${lang}">`).join("")}</head><body><div id="root"><main><h1>Test page</h1><p>Visible content</p></main></div></body></html>`; };

describe("uploaded SEO audit requirements", () => {
  it("shows the confirmed hours with appointment-only visits", () => {
    const en = JSON.parse(readFileSync("src/i18n/locales/en.json", "utf8"));
    expect(en.businessHours.weekday).toBe("Monday–Friday: 07:00–21:00");
    expect(en.businessHours.saturday).toBe("Saturday: 08:00–16:00");
    expect(en.businessHours.appointment).toBe("Visits by appointment only.");
    const scripts = [...readFileSync("index.html", "utf8").matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
    const business = scripts.find((value) => value["@type"] === "LocalBusiness");
    expect(business.openingHoursSpecification.map((hours: any) => [hours.opens, hours.closes])).toEqual([["07:00", "21:00"], ["08:00", "16:00"]]);
  });

  it("requires the page's own canonical in exported HTML", () => {
    expect(() => validatePage(page("/de/"), "/de/")).not.toThrow();
    expect(() => validatePage(page("/en/"), "/de/")).toThrow("incorrect canonical");
  });
  it("rejects missing or duplicate H1s and hidden fallback copy", () => {
    expect(() => validatePage(page("/de/").replace("<h1>", "<h2>"), "/de/")).toThrow("expected one H1");
    expect(() => validatePage(page("/de/").replace("</body>", "<h1>Extra</h1></body>"), "/de/")).toThrow("expected one H1");
    expect(() => validatePage(page("/de/").replace('id="root"', 'id="seo-fallback"'), "/de/")).toThrow("hidden fallback");
  });
  it("rejects missing language alternates and soft hyphens", () => {
    expect(() => validatePage(page("/de/").replace('hreflang="nl"', 'hreflang="xx"'), "/de/")).toThrow("missing nl");
    expect(() => validatePage(page("/de/").replace("Test page", "Test\u00adpage"), "/de/")).toThrow("soft hyphens");
  });
  it("caps the multiplied route count and rejects foreign origins", () => {
    const xml = (paths: string[]) => paths.map((p) => `<loc>${p}</loc>`).join("");
    expect(sitemapPaths(xml(["https://valorform.com/en/", "https://valorform.com/de/"]))).toEqual(["/en/", "/de/"]);
    expect(() => sitemapPaths(xml(["https://example.com/"]))).toThrow("Invalid sitemap URL");
    expect(() => sitemapPaths(xml(Array.from({ length: MAX_PRERENDER_PAGES + 1 }, (_, i) => `https://valorform.com/en/${i}`)))).toThrow("limit");
  });
  it.each([true, false])("saves cookie choice %s and notifies consent listeners", (accepted) => {
    let detail: unknown;
    const listener = (event: Event) => { detail = (event as CustomEvent).detail; };
    window.addEventListener("valorform:consent-change", listener);
    const preferences = { essential: true as const, analytics: accepted, marketing: accepted };
    saveCookiePreferences(preferences);
    expect(JSON.parse(localStorage.getItem("valorform_cookie_consent")!)).toEqual(preferences);
    expect(detail).toEqual(preferences);
    window.removeEventListener("valorform:consent-change", listener);
  });
  it.each(["en", "de", "pl", "nl"])("%s has localized homepage, local body and legal copy without soft hyphens", (lang) => {
    const source = readFileSync(`src/i18n/locales/${lang}.json`, "utf8");
    const data = JSON.parse(source);
    expect(source).not.toMatch(/\u00ad|\\u00ad/);
    expect(data.auditSeo.homeTitle).toBeTruthy();
    expect(data.auditSeo.homeDescription).toBeTruthy();
    expect(data.privacy.sections).toHaveLength(7);
    for (const body of Object.values(data.auditSeo.localBodies) as string[][]) {
      expect(body).toHaveLength(3);
      expect(body.every((p) => p.length > 80)).toBe(true);
    }
  });

  it("gives the German and Polish homepages their own canonical, not the English one", () => {
    for (const path of ["/de/", "/pl/"]) {
      expect(() => validatePage(page(path), path)).not.toThrow();
      expect(() => validatePage(page("/en/"), path)).toThrow(/canonical/);
    }
  });

  it("rejects titles over 60 and descriptions over 155 characters", () => {
    expect(() => validatePage(page("/de/tools").replace("<title>Test</title>", `<title>${"a".repeat(61)}</title>`), "/de/tools")).toThrow(/title longer/);
    expect(() => validatePage(page("/en/view-plans").replace('content="Description"', `content="${"a".repeat(161)}"`), "/en/view-plans")).toThrow(/description longer/);
  });

  it("rejects images without alt text", () => {
    expect(() => validatePage(page("/en/").replace("<p>", '<img src="/a.png" alt=""><p>'), "/en/")).toThrow(/without alt/);
    expect(() => validatePage(page("/en/").replace("<p>", '<img src="/a.png" alt="Lactate Test"><p>'), "/en/")).not.toThrow();
  });

  it("forwards unprefixed and merged addresses instead of duplicating pages", () => {
    const map = redirectMap(["/en/", "/de/", "/en/services/evaluation", "/de/services/evaluation", "/en/categories/normal-people", "/de/categories/normal-people"]);
    expect(map["/services/evaluation"]).toBe("/en/services/evaluation");
    expect(map["/de/normal-people"]).toBe("/de/categories/normal-people");
    expect(map["/pl/elite-athletes"]).toBe("/pl/categories/elite-athletes");
    expect(map["/normal-people"]).toBe("/en/categories/normal-people");
    expect(map["/"]).toBeUndefined();
    const stub = redirectStub("/de/categories/normal-people");
    expect(stub).toContain('<link rel="canonical" href="https://valorform.com/de/categories/normal-people">');
    expect(stub).not.toMatch(/http-equiv="refresh"/i);
    expect(stub).toContain("location.search + location.hash");
    expect(() => redirectStub("https://evil.example/")).toThrow();
  });

  it("gives a forwarding page the title and description of its target", async () => {
    const { pageMeta } = await import("../../scripts/prerender-validation");
    const meta = pageMeta('<title>Plans &amp; prices | Valorform</title><meta name="description" content="Monthly &quot;plans&quot; in Munich">');
    expect(meta).toEqual({ title: "Plans & prices | Valorform", description: 'Monthly "plans" in Munich' });
    const stub = redirectStub("/en/view-plans", meta);
    expect(stub).toContain("<title>Plans &amp; prices | Valorform</title>");
    expect(stub).toContain('<meta name="description" content="Monthly &quot;plans&quot; in Munich">');
    expect(stub).not.toContain("<title>Valorform</title>");
    const sitemap = readFileSync("public/sitemap.xml", "utf8");
    expect(sitemap).not.toMatch(/valorform\.com\/(en|de|pl|nl)\/(normal-people|elite-athletes)</);
  });

  it("lists the coach's stated qualifications and the session rules in every language", () => {
    for (const lang of ["en", "de", "pl", "nl"]) {
      const visit = JSON.parse(readFileSync(`src/i18n/locales/${lang}.json`, "utf8")).visit;
      for (const fact of ["Philip Owczarek", "Associate Degree", "CIMSPA", "ISSA"]) expect(visit.coachText).toContain(fact);
      expect(visit.items.footballTraining.process).toContain("45");
      expect(visit.bookText).toContain("10");
      expect(visit.locationText).toContain("Adalbert-Stifter-Str. 13, 85540 Haar-Ottendichl");
      expect(Object.keys(visit.items)).toHaveLength(18);
    }
  });

  describe("Dec 15 instructions", () => {
    const de = "/de/services/lactate-test";
    it("requires one main landmark on every exported page", () => {
      expect(() => validatePage(page(de).replace("<main>", "<div>").replace("</main>", "</div>"), de)).toThrow(/<main> landmark/);
    });
    it("requires this language's 1200x630 preview image as an absolute URL", () => {
      expect(() => validatePage(page(de).replace(/og-de-/g, "og-en-"), de)).toThrow(/preview image/);
      expect(() => validatePage(page(de).replace(/https:\/\/valorform\.com\/assets\/og/g, "/assets/og"), de)).toThrow(/preview image/);
      expect(() => validatePage(page(de).replace(/assets\/og-de-AbC_1-x\.jpg/g, "icon-512.png"), de)).toThrow(/preview image/);
    });
    it("requires breadcrumbs on subpages but not on language homepages", () => {
      const noCrumbs = (path: string) => page(path).replace('<script type="application/ld+json">{"@type":"BreadcrumbList"}</script>', "");
      expect(() => validatePage(noCrumbs(de), de)).toThrow(/breadcrumb/);
      expect(() => validatePage(noCrumbs("/de/"), "/de/")).not.toThrow();
    });
    it("allows exactly one business entity and no review ratings", () => {
      expect(() => validatePage(page(de).replace("</head>", '<script type="application/ld+json">{"@type":"Organization"}</script></head>'), de)).toThrow(/one LocalBusiness/);
      expect(() => validatePage(page(de).replace('{"@type": "LocalBusiness"}', "{}"), de)).toThrow(/one LocalBusiness/);
      expect(() => validatePage(page(de).replace("</head>", '<script type="application/ld+json">{"@type":"AggregateRating"}</script></head>'), de)).toThrow(/review ratings/);
    });
    it("keeps one URL style in links: no trailing slash on pages, slash on language homepages", () => {
      const withLink = (href: string) => page(de).replace("<p>", `<a href="${href}">x</a><p>`);
      expect(() => validatePage(withLink("/de"), de)).toThrow(/URL style/);
      expect(() => validatePage(withLink("/de/tools/"), de)).toThrow(/URL style/);
      expect(() => validatePage(withLink("/de/tools"), de)).not.toThrow();
      expect(() => validatePage(normalizeHomeLinks(withLink("/de")), de)).not.toThrow();
      expect(normalizeHomeLinks('<a class="x" href="/pl#contact">')).toBe('<a class="x" href="/pl/#contact">');
      expect(normalizeHomeLinks('<a href="/plans">')).toBe('<a href="/plans">');
    });
    it("reports marked placeholders that are visible on a page", () => {
      expect(openPlaceholders("<p>Dauer: [DURATION]</p><script>x=[PRICE]</script>")).toEqual(["[DURATION]"]);
      expect(openPlaceholders("<p>array[0] and [x]</p>")).toEqual([]);
    });
    it("lists only canonical URLs with lastmod in the sitemap, without priority or changefreq", () => {
      const xml = readFileSync("public/sitemap.xml", "utf8");
      const blocks = [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((m) => m[1]);
      expect(blocks.length).toBeGreaterThan(200);
      for (const block of blocks) {
        expect(block).toMatch(/<loc>https:\/\/valorform\.com\/(en|de|pl|nl)\/[^<]*<\/loc>/);
        expect(block).toMatch(/<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/);
        expect(block).not.toMatch(/<priority>|<changefreq>/);
      }
      for (const slug of ["athletiktraining-fussball", "schnelligkeitstraining-fussball", "personal-trainer-fussball-muenchen", "contact"]) {
        for (const lang of ["en", "de", "pl", "nl"]) expect(xml).toContain(`<loc>https://valorform.com/${lang}/${slug}</loc>`);
      }
    });
    it("shows the same price in titles, descriptions and on the page", async () => {
      const { SERVICE_FACTS } = await import("@/data/serviceFacts");
      const { SERVICE_SEO_META } = await import("@/components/ServicePageSEO");
      const pairs = [["lactate", "lactate", "lactate-test"], ["vo2", "vo2max", "vo2-max"], ["diagnostic", "perfDiag", "performance-diagnostic"]] as const;
      for (const lang of ["en", "de", "pl", "nl"]) {
        const seo = JSON.parse(readFileSync(`src/i18n/locales/${lang}.json`, "utf8")).seo;
        for (const [fact, key, slug] of pairs) {
          const price = SERVICE_FACTS[fact].price!;
          expect(SERVICE_SEO_META[slug].price).toBe(price);
          expect(seo[key].title).toContain(String(price));
          expect(seo[key].description).toContain(String(price));
        }
        expect(seo.football.title).toContain(String(SERVICE_FACTS.football.priceFrom));
      }
      // The cheapest football session is the "from" price, and the page reads it from the shared price list.
      expect(FOOTBALL_SESSION_EUR.solo).toBe(SERVICE_FACTS.football.priceFrom);
      expect(Math.min(...Object.values(FOOTBALL_SESSION_EUR))).toBe(SERVICE_FACTS.football.priceFrom);
      expect(readFileSync("src/pages/services/FootballTraining.tsx", "utf8")).toContain('gbp: FOOTBALL_SESSION_EUR.solo, key: "solo"');
      expect(readFileSync("src/pages/services/LactateTest.tsx", "utf8")).toContain(`formatPrice(${SERVICE_FACTS.lactate.price})`);
      expect(readFileSync("src/pages/services/VO2Max.tsx", "utf8")).toContain(`formatPrice(${SERVICE_FACTS.vo2.price})`);
      expect(readFileSync("src/pages/services/PerformanceDiagnostic.tsx", "utf8")).toContain(`formatPrice(${SERVICE_FACTS.diagnostic.price})`);
    });
    it("keeps football sessions at 45 minutes and unconfirmed durations as marked placeholders", async () => {
      const { SERVICE_FACTS } = await import("@/data/serviceFacts");
      expect(SERVICE_FACTS.football.durationMinutes).toBe("45");
      for (const lang of ["en", "de", "pl", "nl"]) {
        const pages = JSON.parse(readFileSync(`src/i18n/locales/${lang}.json`, "utf8")).footballPages.pages;
        for (const key of ["athletik", "speed", "trainer"]) expect(JSON.stringify(pages[key])).toContain("45");
      }
    });
    it("computes calculator example tables with the calculator's own formula", async () => {
      const { TOOLS, toolTableRows } = await import("@/lib/tools/registry");
      for (const tool of TOOLS) {
        const rows = toolTableRows(tool)!;
        expect(rows.length).toBeGreaterThanOrEqual(4);
      }
      const cooper = toolTableRows(TOOLS.find((t) => t.slug === "vo2-max-calculator")!)!;
      const at2400 = cooper.find((r) => r.input === 2400)!.results.find((r) => r.labelKey === "vo2Cooper")!;
      expect(Number(at2400.value)).toBeCloseTo((2400 - 504.9) / 44.73, 1);
    });
    it("names one business entity with coordinates, hours and social links", () => {
      const scripts = [...readFileSync("index.html", "utf8").matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
      expect(scripts).toHaveLength(2);
      const business = scripts.find((value) => value["@type"] === "LocalBusiness");
      const graph = scripts.find((value) => Array.isArray(value["@graph"]));
      expect(business).toBeDefined();
      expect(graph?.["@graph"]).toEqual(expect.arrayContaining([
        expect.objectContaining({
          "@type": "Person",
          "@id": "https://valorform.com/#trainer",
          worksFor: { "@id": "https://valorform.com/#business" },
        }),
        expect.objectContaining({
          "@type": "Service",
          "@id": "https://valorform.com/#personal-training",
          provider: { "@id": "https://valorform.com/#business" },
        }),
      ]));
      expect(business.geo).toMatchObject({ latitude: 48.13205, longitude: 11.73691 });
      expect(business.telephone).toBe("+491781705249");
      expect(business.sameAs.length).toBeGreaterThanOrEqual(3);
      expect(JSON.stringify(business)).not.toMatch(/aggregateRating|"review"/i);
    });
  });
});

describe("per-page loading hints", () => {
  const head = '<head><link rel="preload" as="image" href="/assets/hero-bg-abc.webp" type="image/webp"><link rel="preload" as="font" type="font/woff2" href="/assets/roboto-latin-wght-normal-x.woff2" crossorigin></head>';
  const assets = ["de-Abc123.js", "pl-Zz9_-a.js", "roboto-latin-ext-wght-normal-Q1.woff2"];
  it("preloads the page's language file", async () => {
    const { tuneHead } = await import("../../scripts/prerender-validation");
    expect(tuneHead(head, "/de/services/vo2-max", assets)).toContain('<link rel="modulepreload" href="/assets/de-Abc123.js">');
  });
  it("keeps the hero preload on language homepages only", async () => {
    const { tuneHead } = await import("../../scripts/prerender-validation");
    expect(tuneHead(head, "/de/", assets)).toContain("hero-bg-abc.webp");
    expect(tuneHead(head, "/de/contact", assets)).not.toContain("hero-bg-abc.webp");
  });
  it("preloads the Latin Extended font on Polish pages only", async () => {
    const { tuneHead } = await import("../../scripts/prerender-validation");
    expect(tuneHead(head, "/pl/", assets)).toContain("roboto-latin-ext-wght-normal-Q1.woff2");
    expect(tuneHead(head, "/de/", assets)).not.toContain("latin-ext");
  });
});

describe("links and hreflang point at real pages", () => {
  const real = new Set(["/de/", "/en/", "/de/view-plans", "/en/view-plans"]);
  const redirects = { "/view-plans": "/en/view-plans", "/de/normal-people": "/de/categories/normal-people" };
  it("rejects links to forwarding addresses and to the bare address", async () => {
    const { linkProblems } = await import("../../scripts/prerender-validation");
    expect(linkProblems('<a href="/de/view-plans">x</a><a href="/de/#who-are-we">y</a>', "/de/", real, redirects)).toEqual([]);
    expect(linkProblems('<a href="/view-plans">x</a>', "/de/", real, redirects)).toHaveLength(1);
    expect(linkProblems('<a href="/de/normal-people">x</a>', "/de/", real, redirects)).toHaveLength(1);
    expect(linkProblems('<a href="/#who-are-we">x</a>', "/de/", real, redirects)).toHaveLength(1);
  });
  it("rejects hreflang addresses that are not exported pages", async () => {
    const { linkProblems } = await import("../../scripts/prerender-validation");
    expect(linkProblems('<link rel="alternate" hreflang="x-default" href="https://valorform.com/en/">', "/de/", real, redirects)).toEqual([]);
    expect(linkProblems('<link rel="alternate" hreflang="x-default" href="https://valorform.com/">', "/de/", real, redirects)).toHaveLength(1);
  });
  it("forwarding stubs use no meta refresh", async () => {
    const { redirectStub } = await import("../../scripts/prerender-validation");
    expect(redirectStub("/en/view-plans")).not.toMatch(/http-equiv="refresh"/i);
  });
});

describe("article links keep the visitor's language", () => {
  it("prefixes internal links and leaves prefixed, external and anchor links alone", async () => {
    const { localizeArticleLinks } = await import("@/lib/blog");
    const html = '<a href="/services/vo2-max">a</a><a href="/de/tools">b</a><a href="https://example.com/x">c</a><a href="#top">d</a>';
    expect(localizeArticleLinks(html, "pl")).toBe('<a href="/pl/services/vo2-max">a</a><a href="/de/tools">b</a><a href="https://example.com/x">c</a><a href="#top">d</a>');
  });
});
