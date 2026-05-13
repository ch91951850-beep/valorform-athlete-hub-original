/**
 * Verifies the AI Support Chat keeps the language it was opened with,
 * even when the user switches the website language mid-session.
 */
import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor, cleanup } from "@testing-library/react";
import i18n from "@/i18n/config";
import { SupportChat } from "@/components/SupportChat";

describe("SupportChat language session stability", () => {
  beforeEach(async () => {
    cleanup();
    await i18n.changeLanguage("nl");
    localStorage.clear();
  });

  it("locks chat content to the language active when the chat was opened", async () => {
    render(<SupportChat />);

    // Open chat in NL — only one button (the launcher) is rendered initially
    fireEvent.click(screen.getByRole("button"));

    // NL welcome message
    await waitFor(() =>
      expect(
        screen.getByText(/Welkom bij Valorform AI Support/i)
      ).toBeInTheDocument()
    );

    // Mid-session: switch website language to German
    await i18n.changeLanguage("de");

    // Welcome text must STILL be Dutch (session-locked)
    expect(
      screen.getByText(/Welkom bij Valorform AI Support/i)
    ).toBeInTheDocument();

    // Quick-reply buttons stay Dutch
    expect(screen.getByRole("button", { name: /^Plannen$/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^Prijzen$/i })).toBeInTheDocument();

    // Click Dutch quick-reply → response is Dutch (despite site being DE)
    fireEvent.click(screen.getByRole("button", { name: /^Prijzen$/i }));
    await waitFor(
      () =>
        expect(
          screen.getByText(/Wil je meer details over een specifiek plan/i)
        ).toBeInTheDocument(),
      { timeout: 3000 }
    );
  });

  it("ignores currency-change events during an open chat session", async () => {
    render(<SupportChat />);
    fireEvent.click(screen.getByRole("button"));
    await waitFor(() =>
      expect(screen.getByText(/Welkom bij Valorform AI Support/i)).toBeInTheDocument()
    );

    // Simulate currency switch event (used by CurrencySelector)
    window.dispatchEvent(new Event("currency-change"));

    expect(
      screen.getByText(/Welkom bij Valorform AI Support/i)
    ).toBeInTheDocument();
  });
});
