import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import ManageNewsletter from "../pages/ManageNewsletter";

vi.mock("@/components/Navigation", () => ({ Navigation: () => null }));
vi.mock("@/components/Footer", () => ({ Footer: () => null }));
vi.mock("react-i18next", () => ({ useTranslation: () => ({ t: (key: string) => key }) }));
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

describe("withdrawn newsletter links", () => {
  it.each(["", "&action=unsubscribe", "&action=confirm"])("shows a private inactive state for %s", async action => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ error: "subscription_inactive" }), { status: 409 }));
    vi.stubGlobal("fetch", fetchMock);
    render(<MemoryRouter initialEntries={[`/en/manage-newsletter?token=test${action}`]}><ManageNewsletter /></MemoryRouter>);
    expect(await screen.findByRole("heading", { name: "newsletter.inactive" })).toBeVisible();
    expect(screen.queryByText("Link not valid")).not.toBeInTheDocument();
    expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Save changes" })).not.toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});