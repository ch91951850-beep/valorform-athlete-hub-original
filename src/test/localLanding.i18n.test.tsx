/**
 * Local landing pages — per-locale render + SEO head audit (EN / DE / PL / NL).
 *
 * Loads each local landing page in all four locales and confirms:
 *  - the displayed location name matches the expected translation
 *  - <title>, meta description, og:* and twitter:* come from the locale JSON
 *  - breadcrumb / nav / CTA labels are localized (no German leaking into
 *    EN / PL / NL — e.g. "München Ost", "Startseite", "buchen")
 *
 * The complete article body is included in the language-mixing audit.
 */
import { fitDescription, fitTitle } from "@/lib/seoText";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, waitFor, cleanup } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { CartProvider } from "@/contexts/CartContext";
import { UserProfileProvider } from "@/hooks/useUserProfile";
import { TooltipProvider } from "@/components/ui/tooltip";
import i18n from "@/i18n/config";
import LocalLanding, { LOCAL_PAGE_KEYS, type LocalSlug } from "@/pages/LocalLanding";
import en from "@/i18n/locales/en.json";
import de from "@/i18n/locales/de.json";
import nl from "@/i18n/locales/nl.json";
import pl from "@/i18n/locales/pl.json";

vi.mock("@/hooks/useCurrencyFormat", () => ({
  useCurrencyFormat: () => ({ formatPrice: (v: number) => `£${v}`, isLoading: false }),
}));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    auth: {
      getSession: vi.fn().mockResolvedValue({ data: { session: null } }),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
    },
    from: () => ({
      select: () => ({ eq: () => ({ single: () => Promise.resolve({ data: null }) }) }),
    }),
    functions: { invoke: vi.fn() },
  },
}));

const locales: Record<string, any> = { en, de, nl, pl };
const LANGS = ["en", "de", "nl", "pl"] as const;
const SLUGS = Object.keys(LOCAL_PAGE_KEYS) as LocalSlug[];

/** Expected location name per page per locale. */
const EXPECTED_LOCATION: Record<string, Record<string, string>> = {
  truderingDiagnostics: { en: "Trudering", de: "Trudering", nl: "Trudering", pl: "Trudering" },
  vo2Riem: { en: "Riem", de: "Riem", nl: "Riem", pl: "Riem" },
  trainerEast: {
    en: "Haar-Ottendichl near Munich",
    de: "Haar-Ottendichl bei München",
    nl: "Haar-Ottendichl bij München",
    pl: "Haar-Ottendichl koło Monachium",
  },
};

/** German-only strings that must never appear in EN / PL / NL labels. */
const GERMAN_LEAKS = [
  "München Ost",
  "Startseite",
  "buchen",
  "Häufig gestellte Fragen",
  "Kostenloses Erstgespräch",
  "Weitere lokale Angebote",
  "Leistungsdiagnostik",
  "Laktattest",
];

function mount(slug: LocalSlug) {
  window.history.replaceState({}, "", `/${i18n.language}/${slug}`);
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <HelmetProvider>
      <QueryClientProvider client={qc}>
        <UserProfileProvider>
          <CartProvider>
            <TooltipProvider>
              <MemoryRouter initialEntries={[`/${slug}`]}>
                <LocalLanding slug={slug} />
              </MemoryRouter>
            </TooltipProvider>
          </CartProvider>
        </UserProfileProvider>
      </QueryClientProvider>
    </HelmetProvider>,
  );
}

/** Complete article-scope text, including localized long-form paragraphs.
 *  Shared chrome (Navigation/Footer) is audited separately by footer.locale.test.tsx. */
function labelText(container: HTMLElement): string {
  const scope = (container.querySelector("article") ?? container) as HTMLElement;
  const clone = scope.cloneNode(true) as HTMLElement;

  return clone.textContent ?? "";
}

const head = (sel: string) =>
  document.head.querySelector(sel)?.getAttribute("content") ?? "";

describe("Local landing pages — per-locale rendering & SEO", () => {
  beforeEach(() => {
    document.head
      .querySelectorAll(
        'title, link[rel="canonical"], meta[name="description"], meta[property^="og:"], meta[name^="twitter:"]',
      )
      .forEach((n) => n.remove());
  });
  afterEach(() => cleanup());

  for (const lang of LANGS) {
    for (const slug of SLUGS) {
      const key = LOCAL_PAGE_KEYS[slug];
      const raw = () => locales[lang].localLanding.pages[key];
      // Titles and descriptions are fitted to search-result lengths before they reach the head.
      const expected = () => ({ ...raw(), title: fitTitle(raw().title), description: fitDescription(raw().description) });

      it(`${lang.toUpperCase()} /${slug} shows the expected location name`, async () => {
        await i18n.changeLanguage(lang);
        const { container } = mount(slug);
        const loc = EXPECTED_LOCATION[key][lang];
        expect(expected().neighborhood).toBe(loc);
        // breadcrumb + H1 must carry the localized location
        expect(labelText(container)).toContain(loc);
        expect(container.querySelector("h1")?.textContent).toBe(expected().h1);
      });

      it(`${lang.toUpperCase()} /${slug} head tags (title, description, og, twitter) are localized`, async () => {
        await i18n.changeLanguage(lang);
        mount(slug);
        await waitFor(() => {
          expect(document.title).toBe(expected().title);
        });
        expect(head('meta[name="description"]')).toBe(expected().description);
        expect(head('meta[property="og:title"]')).toBe(expected().title);
        expect(head('meta[property="og:description"]')).toBe(expected().description);
        expect(head('meta[name="twitter:title"]')).toBe(expected().title);
        expect(head('meta[name="twitter:description"]')).toBe(expected().description);
        expect(
          document.head.querySelector('link[rel="canonical"]')?.getAttribute("href"),
        ).toBe(`https://valorform.com/${(i18n.language || "en").split("-")[0]}/${slug}`);
      });

      if (lang !== "de") {
        it(`${lang.toUpperCase()} /${slug} has no hardcoded German labels`, async () => {
          await i18n.changeLanguage(lang);
          const { container } = mount(slug);
          const text = labelText(container);
          const leaks = GERMAN_LEAKS.filter((g) => text.includes(g));
          expect(leaks, `German strings leaked into ${lang} /${slug}: ${leaks.join(", ")}`).toEqual([]);

          const headText = [
            expected().title,
            expected().description,
            expected().h1,
            expected().intro,
          ].join(" ");
          const headLeaks = GERMAN_LEAKS.filter((g) => headText.includes(g));
          expect(headLeaks, `German strings in ${lang} SEO fields for /${slug}`).toEqual([]);
        });
      }
    }
  }

  it("every locale defines all local-landing keys", () => {
    const required = [
      "breadcrumbHome",
      "breadcrumbAria",
      "ctaConsult",
      "ctaVo2",
      "ctaLactate",
      "faqTitle",
      "moreLocal",
    ];
    for (const lang of LANGS) {
      const ll = locales[lang].localLanding;
      expect(ll, `localLanding missing in ${lang}`).toBeTruthy();
      for (const k of required) expect(ll[k], `localLanding.${k} missing in ${lang}`).toBeTruthy();
      for (const slug of SLUGS) {
        const p = ll.pages[LOCAL_PAGE_KEYS[slug]];
        for (const f of ["neighborhood", "title", "description", "h1", "intro", "faq1q", "faq1a", "faq2q", "faq2a", "faq3q", "faq3a"]) {
          expect(p?.[f], `localLanding.pages.${LOCAL_PAGE_KEYS[slug]}.${f} missing in ${lang}`).toBeTruthy();
        }
      }
    }
  });
});
