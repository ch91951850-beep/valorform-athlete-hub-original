import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import AdminMaintenance from "@/pages/AdminMaintenance";
import { AdminRoute } from "@/components/AdminRoute";

const mocks = vi.hoisted(() => ({
  status: { enabled: false, expectedReadyAt: null as string | null },
  update: vi.fn(),
  select: vi.fn(),
  session: vi.fn(),
  role: vi.fn(),
  connect: vi.fn().mockResolvedValue(undefined),
}));
vi.mock("@/hooks/useMaintenance", () => ({
  maintenanceQueryKey: ["site-maintenance"],
  useMaintenance: () => ({ data: mocks.status, isPending: false, error: null }),
}));
vi.mock("@/hooks/useUserProfile", () => ({ useUserProfile: () => ({ connect: mocks.connect }) }));
vi.mock("@/lib/backend", () => ({ loadBackend: async () => ({
  from: () => ({ update: mocks.update }),
  auth: { getSession: mocks.session },
  rpc: mocks.role,
}) }));
vi.mock("react-i18next", () => ({ useTranslation: () => ({ i18n: { language: "en" } }) }));

function openPage(protectedPage = false) {
  return render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
    <MemoryRouter initialEntries={["/admin/maintenance"]}><Routes>
      <Route path="/admin/maintenance" element={protectedPage ? <AdminRoute><AdminMaintenance /></AdminRoute> : <AdminMaintenance />} />
      <Route path="/login" element={<p>Sign in required</p>} />
      <Route path="/" element={<p>Public homepage</p>} />
    </Routes></MemoryRouter>
  </QueryClientProvider>);
}

beforeEach(() => {
  vi.clearAllMocks();
  mocks.status = { enabled: false, expectedReadyAt: null };
  mocks.select.mockResolvedValue({ data: [{ id: 1 }], error: null });
  mocks.update.mockReturnValue({ eq: () => ({ select: mocks.select }) });
  mocks.session.mockResolvedValue({ data: { session: { user: { id: "test-admin" } } } });
  mocks.role.mockResolvedValue({ data: true, error: null });
});
afterEach(cleanup);

describe("maintenance controls", () => {
  it.each([false, true])("saves the opposite switch state when maintenance is %s", async enabled => {
    mocks.status.enabled = enabled;
    openPage();
    fireEvent.click(screen.getByRole("button", { name: enabled ? "Turn maintenance off" : "Turn maintenance on" }));
    await screen.findByText("Maintenance settings saved");
    expect(mocks.update).toHaveBeenCalledWith({ enabled: !enabled });
  });
  it("saves a future reopening estimate without changing the switch", async () => {
    openPage();
    const date = `${new Date().getFullYear() + 1}-06-01T12:00`;
    fireEvent.change(screen.getByLabelText("Estimated reopening (your local time)"), { target: { value: date } });
    fireEvent.click(screen.getByRole("button", { name: "Save reopening estimate" }));
    await screen.findByText("Maintenance settings saved");
    expect(mocks.update).toHaveBeenCalledWith({ expected_ready_at: new Date(date).toISOString() });
  });
  it("rejects past estimates before sending a change", () => {
    openPage();
    fireEvent.change(screen.getByLabelText("Estimated reopening (your local time)"), { target: { value: "2020-01-01T12:00" } });
    fireEvent.click(screen.getByRole("button", { name: "Save reopening estimate" }));
    expect(screen.getByText("Choose a future reopening time.")).toBeVisible();
    expect(mocks.update).not.toHaveBeenCalled();
  });
  it("clears only the reopening estimate", async () => {
    openPage();
    fireEvent.click(screen.getByRole("button", { name: "Clear estimate" }));
    await screen.findByText("Maintenance settings saved");
    expect(mocks.update).toHaveBeenCalledWith({ expected_ready_at: null });
  });
  it("does not report success when permission denies the update", async () => {
    mocks.select.mockResolvedValue({ data: [], error: null });
    openPage();
    fireEvent.click(screen.getByRole("button", { name: "Turn maintenance on" }));
    await screen.findByText("Settings could not be saved. Please try again.");
    expect(screen.queryByText("Maintenance settings saved")).not.toBeInTheDocument();
  });
});

describe("server-verified maintenance administrator access", () => {
  it("allows only a successful server role check", async () => {
    openPage(true);
    await screen.findByRole("heading", { name: "Website maintenance" });
    expect(mocks.role).toHaveBeenCalledWith("has_role", { _user_id: "test-admin", _role: "admin" });
  });
  it.each([{ data: false, error: null }, { data: null, error: new Error("Unavailable") }])("refuses a false or failed role check", async answer => {
    mocks.role.mockResolvedValue(answer);
    openPage(true);
    await screen.findByText("Public homepage");
    expect(screen.queryByRole("heading", { name: "Website maintenance" })).not.toBeInTheDocument();
  });
  it("sends a signed-out visitor to sign in without calling the role check", async () => {
    mocks.session.mockResolvedValue({ data: { session: null } });
    openPage(true);
    await screen.findByText("Sign in required");
    await waitFor(() => expect(mocks.role).not.toHaveBeenCalled());
  });
});