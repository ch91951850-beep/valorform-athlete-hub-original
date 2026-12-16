import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import i18n from "@/i18n/config";
import Book from "@/pages/Book";

vi.mock("@/hooks/useUserProfile", () => ({ useUserProfile: () => ({ user: null, profile: null }) }));
vi.mock("@/hooks/useCurrencyFormat", () => ({ useCurrencyFormat: () => ({ formatPrice: String }) }));
vi.mock("@/components/Navigation", () => ({ Navigation: () => null }));
vi.mock("@/components/Footer", () => ({ Footer: () => null }));
vi.mock("@/components/ScrollToTop", () => ({ ScrollToTop: () => null }));

describe("anonymous booking page export", () => {
  beforeEach(() => { localStorage.clear(); sessionStorage.clear(); });

  it.each(["de", "en", "nl", "pl"])("renders %s without a date or time selected", async (lang) => {
    await i18n.changeLanguage(lang);
    render(<MemoryRouter initialEntries={[`/${lang}/book`]}>
      <QueryClientProvider client={new QueryClient()}><Book /></QueryClientProvider>
    </MemoryRouter>);
    expect(screen.getByRole("heading", { level: 1, name: i18n.t("bookPage.h1") })).toBeVisible();
    expect(screen.getByRole("button", { name: i18n.t("bookPage.submit") })).toBeVisible();
  });
});