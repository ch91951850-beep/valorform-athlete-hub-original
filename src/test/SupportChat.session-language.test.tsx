/**
 * Ensures the AI Support Chat keeps the language it was opened with,
 * even when the user switches the website language or currency mid-session.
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

  it("locks responses to the language active when the chat was opened", async () => {
    render(<SupportChat />);

    // Open chat in NL — welcome message must be Dutch
    const launcher = screen.getByRole("button");
    fireEvent.click(launcher);

    await waitFor(() =>
      expect(
        screen.getByText(/Welkom bij Valorform AI Support/i)
      ).toBeInTheDocument()
    );

    // Mid-session: switch website language to German
    await i18n.changeLanguage("de");

    // Welcome message must still be in Dutch (session-locked)
    expect(
      screen.getByText(/Welkom bij Valorform AI Support/i)
    ).toBeInTheDocument();

    // Quick-action buttons must still be in Dutch
    expect(screen.getByRole("button", { name: /^Plannen$/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^Prijzen$/i })).toBeInTheDocument();

    // Click the Dutch "Prijzen" quick action — response must be Dutch too
    fireEvent.click(screen.getByRole("button", { name: /^Prijzen$/i }));

    await waitFor(
      () =>
        expect(
          screen.getByText(/Wil je meer details over een specifiek plan/i)
        ).toBeInTheDocument(),
      { timeout: 3000 }
    );
  });

  it("picks up the new language only after the chat is closed and reopened", async () => {
    render(<SupportChat />);

    // Open in NL
    fireEvent.click(screen.getByRole("button"));
    await waitFor(() =>
      expect(screen.getByText(/Welkom bij Valorform AI Support/i)).toBeInTheDocument()
    );

    // Switch site language to DE while chat is open
    await i18n.changeLanguage("de");

    // Close chat using the X button (last button = close inside the open card header)
    const closeButtons = screen.getAllByRole("button");
    fireEvent.click(closeButtons[closeButtons.length - 1] || closeButtons[0]);

    // Reopen — should now be in German
    await waitFor(() => screen.getByRole("button"));
    fireEvent.click(screen.getByRole("button"));

    await waitFor(() =>
      expect(
        screen.getByText(/Willkommen beim Valorform AI Support/i)
      ).toBeInTheDocument()
    );
  });
});
