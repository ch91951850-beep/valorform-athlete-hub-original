export interface MaintenanceStatus {
  enabled: boolean;
  expectedReadyAt: string | null;
}

export function maintenanceDisplay(status: MaintenanceStatus | null, now = Date.now()) {
  const ready = status?.expectedReadyAt ? Date.parse(status.expectedReadyAt) : NaN;
  return { expectedReadyAt: Number.isFinite(ready) && ready > now ? ready : null };
}

/** Keep owner access and already-started payment/auth flows usable. This is a display gate, not API authorization. */
export function maintenanceExempt(path: string) {
  return path === "/admin" || path.startsWith("/admin/") || ["/login", "/reset-password", "/verify-email", "/payment-success", "/payment-failed", "/maintenance"].includes(path);
}

export async function readMaintenance(): Promise<MaintenanceStatus> {
  const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/rest/v1/site_maintenance?id=eq.1&select=enabled,expected_ready_at`, {
    headers: { apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY }, cache: "no-store", signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) throw new Error("Maintenance status unavailable");
  const rows = await response.json();
  const row = rows?.[0];
  if (!row || typeof row.enabled !== "boolean" || !(row.expected_ready_at === null || typeof row.expected_ready_at === "string")) throw new Error("Invalid maintenance status");
  return { enabled: row.enabled, expectedReadyAt: row.expected_ready_at };
}