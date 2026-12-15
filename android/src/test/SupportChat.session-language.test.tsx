/**
 * Verifies the AI Support Chat keeps the language it was opened with,
 * even when the user switches the website language mid-session.
 */
import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen, fireEvent, waitFor, cleanup } from "@testing-library/react";
import i18n from "@/i18n/config";
import { SupportChat } from "@/components/SupportChat";

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    functions: {
      invoke: vi.fn().mockResolvedValue({ data: { reply: "ok" }, error: null }),
    },
  },
}));

// The chat is for signed-in visitors; this test is about its language.
vi.mock("@/hooks/useUserProfile", () => ({ useUserProfile: () => ({ user: { id: "visitor" } }) }));

describe("SupportChat language session stability", () => {
  beforeEach(async () => {
    cleanup();
    await i18n.changeLanguage("nl");
    localStorage.clear();
  });

  it("locks chat welcome + quick-reply labels to the language active when opened", async () => {
    render(<SupportChat />);
    fireEvent.click(screen.getByRole("button", { name: /supportchat openen/i }));

    await waitFor(() =>
      expect(screen.getByText(/Hoi, ik ben de AI-assistent van Valorform/i)).toBeInTheDocument()
    );

    await i18n.changeLanguage("de");

    expect(screen.getByText(/Hoi, ik ben de AI-assistent van Valorform/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^Plannen$/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^Prijzen$/i })).toBeInTheDocument();
  });
});
