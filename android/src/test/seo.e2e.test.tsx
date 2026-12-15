/**
 * End-to-end head-tag check for Home (/), Reviews (/reviews) and
 * View Plans (/view-plans). Mounts each route through the real
 * <App /> tree (Router, Helmet, i18n) and asserts that the canonical
 * link plus OpenGraph and Twitter meta tags render correctly.
 */
import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
// Initialise i18n so pages that build their SEO title via t() resolve real strings.
import "@/i18n/config";
import { HelmetProvider } from "react-helmet-async";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { CartProvider } from "@/contexts/CartContext";
import { UserProfileProvider } from "@/hooks/useUserProfile";
import { TooltipProvider } from "@/components/ui/tooltip";
import Index from "@/pages/Index";
import Reviews from "@/pages/Reviews";
import ViewPlans from "@/pages/ViewPlans";

// Stub network-heavy hooks/components that aren't relevant to SEO head tags.
vi.mock("@/hooks/useCurrencyFormat", () => ({
  useCurrencyFormat: () => ({
    formatPrice: (gbp: number) => `£${gbp}`,
    isLoading: false,
  }),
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

const SITE = "https://valorform.com";
import i18nInstance from "@/i18n/config";
// Locale-prefixed URLs: canonical/og:url are self-referential per locale.
const localePrefix = () => {
  const l = (i18nInstance.language || "en").split("-")[0];
  return `/${l}`;
};

interface Case {
  label: string;
  path: string;
  Page: React.ComponentType;
  expectedTitleIncludes: string;
}

const cases: Case[] = [
  { label: "Home",       path: "/",            Page: Index,     expectedTitleIncludes: "Valorform" },
  { label: "Reviews",    path: "/reviews",     Page: Reviews,   expectedTitleIncludes: "Reviews" },
  { label: "View Plans", path: "/view-plans",  Page: ViewPlans, expectedTitleIncludes: "Prices" },
];

function mount(c: Case) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  window.history.replaceState({}, "", `${localePrefix()}${c.path === "/" ? "/" : c.path}`);
  return render(
    <HelmetProvider>
      <QueryClientProvider client={qc}>
        <UserProfileProvider>
          <CartProvider>
            <TooltipProvider>
              <MemoryRouter initialEntries={[c.path]}>
                <c.Page />
              </MemoryRouter>
            </TooltipProvider>
          </CartProvider>
        </UserProfileProvider>
      </QueryClientProvider>
    </HelmetProvider>,
  );
}

describe("E2E SEO head tags — Home, Reviews, View Plans", () => {
  beforeEach(() => {
    document.head
      .querySelectorAll(
        'link[rel="canonical"], meta[property^="og:"], meta[name^="twitter:"], meta[name="description"], title',
      )
      .forEach((n) => n.remove());
  });

  for (const c of cases) {
    it(`${c.label} renders canonical, og:* and twitter:* tags`, async () => {
      mount(c);

      await waitFor(
        () => {
          const canonical = document.head.querySelector(
            'link[rel="canonical"]',
          ) as HTMLLinkElement | null;
          expect(canonical, "canonical link should be present").not.toBeNull();
          expect(canonical!.href).toBe(`${SITE}${localePrefix()}${c.path === "/" ? "/" : c.path}`);
        },
        { timeout: 4000 },
      );

      const ogUrl = document.head.querySelector('meta[property="og:url"]') as HTMLMetaElement | null;
      const ogTitle = document.head.querySelector('meta[property="og:title"]') as HTMLMetaElement | null;
      const ogDesc = document.head.querySelector('meta[property="og:description"]') as HTMLMetaElement | null;
      const ogType = document.head.querySelector('meta[property="og:type"]') as HTMLMetaElement | null;
      const twCard = document.head.querySelector('meta[name="twitter:card"]') as HTMLMetaElement | null;
      const twTitle = document.head.querySelector('meta[name="twitter:title"]') as HTMLMetaElement | null;
      const desc = document.head.querySelector('meta[name="description"]') as HTMLMetaElement | null;

      expect(ogUrl?.content).toBe(`${SITE}${localePrefix()}${c.path === "/" ? "/" : c.path}`);
      expect(ogTitle?.content).toContain(c.expectedTitleIncludes);
      expect(ogDesc?.content?.length ?? 0).toBeGreaterThan(20);
      expect(ogType?.content).toBeTruthy();
      expect(twCard?.content).toBeTruthy();
      expect(twTitle?.content).toContain(c.expectedTitleIncludes);
      expect(desc?.content?.length ?? 0).toBeGreaterThan(20);
      expect(document.title).toContain(c.expectedTitleIncludes);
    });
  }
});
