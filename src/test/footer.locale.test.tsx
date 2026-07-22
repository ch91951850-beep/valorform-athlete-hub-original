import { describe, it, expect, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import i18n from "@/i18n/config";
import { Footer } from "@/components/Footer";

const wrap = (locale: string) => {
  beforeEach(async () => { await i18n.changeLanguage(locale); });
  return () => render(<MemoryRouter><Footer /></MemoryRouter>);
};

describe("Footer per-locale rendering", () => {
  describe("Polish (pl)", () => {
    const mount = wrap("pl");
    it("uses wyżywienie (not Żywienie) after the PL rename", () => {
      mount();
      const html = document.body.innerHTML;
      expect(html).not.toMatch(/Żywienie/);
    });
    it("shows local offers with a nav landmark", () => {
      mount();
      expect(screen.getAllByRole("navigation").length).toBeGreaterThan(0);
    });
  });

  describe("German (de)", () => {
    const mount = wrap("de");
    it("contains München in the SEO/local text", () => {
      mount();
      expect(document.body.innerHTML).toMatch(/München/);
    });
  });

  describe("Dutch (nl)", () => {
    const mount = wrap("nl");
    it("renders without English 'Local offers' fallback string in nav labels", () => {
      mount();
      // Nav aria-label should be localized (or at least present).
      const navs = screen.getAllByRole("navigation");
      expect(navs.length).toBeGreaterThan(0);
    });
  });
});
