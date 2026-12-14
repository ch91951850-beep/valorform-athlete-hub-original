/**
 * Per-locale head-tag regression for /areas-of-expertise and
 * /view-plans. Renders each page under EN / DE / NL / PL and asserts
 * <title> and <meta name="description"> come from the locale JSON —
 * catches regressions where a page reverts to English defaults.
 */
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, waitFor, cleanup } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { CartProvider } from "@/contexts/CartContext";
import { UserProfileProvider } from "@/hooks/useUserProfile";
import { TooltipProvider } from "@/components/ui/tooltip";
import i18n from "@/i18n/config";
import { fitDescription, fitTitle } from "@/lib/seoText";
import WhatAreWeDoing from "@/pages/WhatAreWeDoing";
import ViewPlans from "@/pages/ViewPlans";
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

const locales = { en, de, nl, pl } as Record<string, any>;
const cases = [
  { path: "/areas-of-expertise", Page: WhatAreWeDoing, key: "areasOfExpertise" },
  { path: "/view-plans", Page: ViewPlans, key: "viewPlans" },
];

function mount(path: string, Page: React.ComponentType) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <HelmetProvider>
      <QueryClientProvider client={qc}>
        <UserProfileProvider>
          <CartProvider>
            <TooltipProvider>
              <MemoryRouter initialEntries={[path]}>
                <Page />
              </MemoryRouter>
            </TooltipProvider>
          </CartProvider>
        </UserProfileProvider>
      </QueryClientProvider>
    </HelmetProvider>,
  );
}

describe("Per-locale SEO head tags", () => {
  beforeEach(() => {
    document.head
      .querySelectorAll('title, link[rel="canonical"], meta[name="description"], meta[property^="og:"], meta[name^="twitter:"]')
      .forEach((n) => n.remove());
  });
  afterEach(() => cleanup());

  for (const lang of ["en", "de", "nl", "pl"] as const) {
    for (const c of cases) {
      it(`${lang.toUpperCase()} ${c.path} uses locale-specific title + description`, async () => {
        await i18n.changeLanguage(lang);
        const expected = locales[lang]?.seo?.[c.key];
        expect(expected?.title, `seo.${c.key}.title missing in ${lang}`).toBeTruthy();

        mount(c.path, c.Page);

        await waitFor(
          () => {
            expect(document.title).toBe(fitTitle(expected.title));
          },
          { timeout: 4000 },
        );

        const desc = document.head.querySelector('meta[name="description"]') as HTMLMetaElement | null;
        expect(desc?.content).toBe(fitDescription(expected.description));
      });
    }
  }
});
