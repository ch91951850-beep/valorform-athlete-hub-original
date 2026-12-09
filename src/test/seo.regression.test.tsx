import { describe, it, expect, beforeEach } from "vitest";
import { render, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { SEO } from "@/components/SEO";

const SITE = "https://valorform.com";
import i18nInstance from "@/i18n/config";
// Locale-prefixed URLs: canonical/og:url are self-referential per locale.
const localePrefix = () => {
  const l = (i18nInstance.language || "en").split("-")[0];
  return `/${l}`;
};

interface Case {
  path: string;
  title: string;
  description: string;
}

const cases: Case[] = [
  { path: "/", title: "Home — Valorform", description: "Home page description for Valorform." },
  { path: "/reviews", title: "Reviews — Valorform", description: "Client case studies." },
  { path: "/view-plans", title: "Plans — Valorform", description: "Plans page description." },
  { path: "/areas-of-expertise", title: "Areas of Expertise — Valorform", description: "Services overview." },
  { path: "/categories/athletic-training", title: "Athletic Training — Valorform", description: "Athletic training." },
  { path: "/categories/football-training", title: "Football Training — Valorform", description: "Football training." },
  { path: "/categories/elite-athletes", title: "Elite — Valorform", description: "Elite programmes." },
  { path: "/categories/normal-people", title: "Fitness Enthusiasts — Valorform", description: "Enthusiast plans." },
];

function renderSEO(c: Case) {
  window.history.replaceState({}, "", `${localePrefix()}${c.path === "/" ? "/" : c.path}`);
  return render(
    <HelmetProvider>
      <MemoryRouter initialEntries={[c.path]}>
        <SEO title={c.title} description={c.description} path={c.path} />
      </MemoryRouter>
    </HelmetProvider>,
  );
}

describe("SEO regression: per-page canonical + OpenGraph", () => {
  beforeEach(() => {
    // Strip any meta/link previously added by Helmet between runs.
    document.head.querySelectorAll('link[rel="canonical"], meta[property^="og:"], meta[name^="twitter:"], meta[name="description"], title').forEach((n) => n.remove());
  });

  for (const c of cases) {
    it(`emits self-referential canonical and og:url for ${c.path}`, async () => {
      renderSEO(c);

      await waitFor(() => {
        const canonical = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
        expect(canonical, "canonical link should be present").not.toBeNull();
        expect(canonical!.href).toBe(`${SITE}${localePrefix()}${c.path === "/" ? "/" : c.path}`);
      });

      const ogUrl = document.head.querySelector('meta[property="og:url"]') as HTMLMetaElement | null;
      const ogTitle = document.head.querySelector('meta[property="og:title"]') as HTMLMetaElement | null;
      const ogDesc = document.head.querySelector('meta[property="og:description"]') as HTMLMetaElement | null;
      const ogType = document.head.querySelector('meta[property="og:type"]') as HTMLMetaElement | null;
      const twCard = document.head.querySelector('meta[name="twitter:card"]') as HTMLMetaElement | null;
      const twTitle = document.head.querySelector('meta[name="twitter:title"]') as HTMLMetaElement | null;
      const desc = document.head.querySelector('meta[name="description"]') as HTMLMetaElement | null;

      expect(ogUrl?.content).toBe(`${SITE}${localePrefix()}${c.path === "/" ? "/" : c.path}`);
      expect(ogTitle?.content).toBe(c.title);
      expect(ogDesc?.content).toBe(c.description);
      expect(ogType?.content).toBe("website");
      expect(twCard?.content).toBeTruthy();
      expect(twTitle?.content).toBe(c.title);
      expect(desc?.content).toBe(c.description);
      expect(document.title).toBe(c.title);
    });
  }
});
