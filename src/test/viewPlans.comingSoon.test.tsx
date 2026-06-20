import { describe, it, expect, beforeEach, vi } from "vitest";

// Mock heavy hooks BEFORE importing the page, so Navigation, currency
// formatting, etc. don't hit Supabase/network in the test environment.
vi.mock("@/hooks/useUserProfile", () => ({
  useUserProfile: () => ({ user: null, profile: null, loading: false, refreshProfile: async () => {} }),
  UserProfileProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));
vi.mock("@/hooks/useCurrencyFormat", () => ({
  useCurrencyFormat: () => ({
    formatPrice: (n: number) => `€${n}`,
    isLoading: false,
    getCurrencySymbol: () => "€",
    getCurrencyCode: () => "EUR",
    getExchangeRate: () => 1,
  }),
}));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    auth: {
      getSession: async () => ({ data: { session: null } }),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
    },
    from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null, error: null }) }) }) }),
    channel: () => ({ on: () => ({ subscribe: () => ({ unsubscribe: () => {} }) }) }),
    removeChannel: () => {},
  },
}));

import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { I18nextProvider } from "react-i18next";
import i18n from "@/i18n/config";
import ViewPlans from "@/pages/ViewPlans";
import { CartProvider, useCart } from "@/contexts/CartContext";
import { COMING_SOON_IDS, isComingSoonId } from "@/lib/comingSoon";

function renderViewPlans() {
  return render(
    <HelmetProvider>
      <I18nextProvider i18n={i18n}>
        <MemoryRouter initialEntries={["/view-plans"]}>
          <CartProvider>
            <ViewPlans />
          </CartProvider>
        </MemoryRouter>
      </I18nextProvider>
    </HelmetProvider>,
  );
}

describe("ViewPlans — Coming Soon, audience & availability", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("shows Munich + Online availability badges on the page", () => {
    renderViewPlans();
    const badgeRows = screen.getAllByTestId("availability-badges");
    expect(badgeRows.length).toBeGreaterThan(0);
    const allText = badgeRows.map((n) => n.textContent).join(" | ");
    expect(allText).toMatch(/Munich/);
    expect(allText).toMatch(/Online/);
  });

  it("renders 'Coming Soon' for lactate, lactate+vo2 and performance diagnostic", () => {
    renderViewPlans();
    const comingSoonBtns = screen.getAllByText(/Coming Soon/i);
    // At least 3 assessment cards are gated behind Coming Soon
    expect(comingSoonBtns.length).toBeGreaterThanOrEqual(3);
    comingSoonBtns.forEach((el) => {
      const btn = el.closest("button");
      expect(btn).not.toBeNull();
      expect(btn).toBeDisabled();
    });
  });

  it("shows 'Who it's for' captions for every football tier", () => {
    renderViewPlans();
    // Football audience copy includes distinctive substrings
    expect(screen.getAllByText(/1 player.*personalised coaching/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/2 players.*similar age/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/3 players/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/strikers\/forwards/i).length).toBeGreaterThan(0);
  });

  it("CartContext blocks adding any COMING_SOON_IDS item", () => {
    // Drive the cart imperatively to assert the centralized guard.
    let captured: { add: ReturnType<typeof useCart>["addItem"]; count: () => number } | null = null;
    const Probe = () => {
      const { addItem, items } = useCart();
      captured = { add: addItem, count: () => items.length };
      return null;
    };
    render(
      <CartProvider>
        <Probe />
      </CartProvider>,
    );
    expect(captured).not.toBeNull();
    for (const id of COMING_SOON_IDS) {
      captured!.add({
        id,
        name: id,
        price: "€0",
        duration: "x",
        category: "service",
        quantity: 1,
      });
    }
    expect(captured!.count()).toBe(0);
    // sanity
    expect(isComingSoonId("assess-lactate")).toBe(true);
    expect(isComingSoonId("evaluation")).toBe(false);
  });
});
