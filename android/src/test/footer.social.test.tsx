/**
 * Verifies the footer social icons link to the correct Valorform
 * URLs and open in a new tab (target="_blank" + rel="noopener noreferrer").
 * Runs across EN / DE / NL / PL because the icons are locale-agnostic.
 */
import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { Footer } from "@/components/Footer";
import i18n from "@/i18n/config";

const EXPECTED: Record<string, string> = {
  YouTube: "https://www.youtube.com/@Valorform",
  Instagram: "https://www.instagram.com/valorform_performance/",
  TikTok: "https://www.tiktok.com/@valorform_performance",
};

function mount() {
  return render(
    <HelmetProvider>
      <MemoryRouter>
        <Footer />
      </MemoryRouter>
    </HelmetProvider>,
  );
}

describe("Footer social icons — URLs + target=_blank in EN/DE/NL/PL", () => {
  beforeEach(() => cleanup());

  for (const lang of ["en", "de", "nl", "pl"] as const) {
    it(`opens correct URLs in a new tab (${lang.toUpperCase()})`, async () => {
      await i18n.changeLanguage(lang);
      mount();
      for (const [label, href] of Object.entries(EXPECTED)) {
        const a = screen.getByLabelText(label) as HTMLAnchorElement;
        expect(a.getAttribute("href"), `${label} href`).toBe(href);
        expect(a.getAttribute("target"), `${label} target`).toBe("_blank");
        const rel = a.getAttribute("rel") ?? "";
        expect(rel).toContain("noopener");
        expect(rel).toContain("noreferrer");
      }
    });
  }
});
