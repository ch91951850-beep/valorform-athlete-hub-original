import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { sitemapPaths, validatePage, MAX_PRERENDER_PAGES } from "../../scripts/prerender-validation";
import { saveCookiePreferences } from "@/lib/cookiePreferences";

const page = (path: string) => `<html><head><title>Test</title><meta name="description" content="Description"><link rel="canonical" href="https://valorform.com${path}">${["en", "de", "pl", "nl", "x-default"].map((lang) => `<link hreflang="${lang}">`).join("")}</head><body><div id="root"><h1>Test page</h1><p>Visible content</p></div></body></html>`;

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
});
