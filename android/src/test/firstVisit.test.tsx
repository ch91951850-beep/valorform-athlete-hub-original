import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, act } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import "@/i18n/config";
import { ContactForm } from "@/components/ContactForm";
import { CookieConsent } from "@/components/CookieConsent";

describe("first visit", () => {
  beforeEach(() => localStorage.clear());

  it("has no automatic welcome pop-up", () => {
    expect(existsSync("src/components/WelcomePopup.tsx")).toBe(false);
    expect(readFileSync("src/pages/Index.tsx", "utf8")).not.toMatch(/WelcomePopup/);
  });

  it("keeps the message optional and links the consent line to the privacy policy", () => {
    const { container } = render(<MemoryRouter><ContactForm showCategorySelection /></MemoryRouter>);
    const message = container.querySelector("#cf-message") as HTMLTextAreaElement;
    expect(message.required).toBe(false);
    expect((container.querySelector("#cf-name") as HTMLInputElement).required).toBe(true);
    expect(container.querySelector('form a[href="/privacy"]')).not.toBeNull();
  });

  it("shows Reject and Accept as two equally styled buttons", async () => {
    const { container } = render(<MemoryRouter><CookieConsent /></MemoryRouter>);
    await act(async () => { await new Promise((r) => setTimeout(r, 1100)); });
    const buttons = Array.from(container.querySelectorAll("button")).filter((b) => b.className.includes("w-full"));
    expect(buttons).toHaveLength(2);
    expect(buttons[0].className).toBe(buttons[1].className);
    expect(screen.getAllByRole("button").length).toBeGreaterThanOrEqual(2);
  });

  it("writes VO2 with a plain 2 in every language", () => {
    const dir = "src/i18n/locales";
    for (const file of readdirSync(dir)) expect(readFileSync(join(dir, file), "utf8")).not.toContain("VO₂");
  });
});
