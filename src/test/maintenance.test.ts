import { describe, expect, it } from "vitest";
import { maintenanceDisplay } from "@/lib/maintenance";

const now = Date.parse("2026-12-15T10:00:00Z");
const status = { percent: 42, updatedAt: "2026-12-15T09:59:30Z", expectedReadyAt: "2026-12-15T11:00:00Z" };
describe("truthful maintenance progress", () => {
  it("shows reported progress without inventing it from elapsed time", () => {
    expect(maintenanceDisplay(status, now).percent).toBe(42);
    expect(maintenanceDisplay(status, now + 30_000).percent).toBe(42);
  });
  it("does not invent missing progress or reopening times", () => {
    expect(maintenanceDisplay(null, now)).toEqual({ percent: null, expectedReadyAt: null });
  });
  it("hides stale updates", () => {
    expect(maintenanceDisplay(status, now + 120_000)).toEqual({ percent: null, expectedReadyAt: null });
  });
  it("rejects invalid and future-dated progress", () => {
    for (const percent of [-1, 101, NaN, Infinity]) expect(maintenanceDisplay({ ...status, percent }, now).percent).toBeNull();
    expect(maintenanceDisplay({ ...status, updatedAt: "2026-12-15T11:00:00Z" }, now).percent).toBeNull();
  });
  it("never promises an already elapsed reopening time", () => {
    expect(maintenanceDisplay({ ...status, expectedReadyAt: "2026-12-15T09:00:00Z" }, now).expectedReadyAt).toBeNull();
  });
});