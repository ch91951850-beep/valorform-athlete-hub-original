/** Only operator/job-reported progress is meaningful; elapsed time is not progress. */
export interface MaintenanceStatus {
  percent: number | null;
  expectedReadyAt: string | null;
  updatedAt: string;
}

export function maintenanceDisplay(status: MaintenanceStatus | null, now = Date.now()) {
  const updated = status ? Date.parse(status.updatedAt) : NaN;
  const fresh = Number.isFinite(updated) && updated <= now && now - updated <= 120_000;
  const percent = fresh && typeof status?.percent === "number" && Number.isFinite(status.percent)
    && status.percent >= 0 && status.percent <= 100 ? status.percent : null;
  const ready = fresh && status?.expectedReadyAt ? Date.parse(status.expectedReadyAt) : NaN;
  return { percent, expectedReadyAt: Number.isFinite(ready) && ready > now ? ready : null };
}