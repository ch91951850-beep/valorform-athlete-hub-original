import { describe, expect, it } from "vitest";
import { maintenanceDisplay, maintenanceExempt } from "@/lib/maintenance";
const now = Date.parse("2026-12-15T10:00:00Z");
describe("owner-controlled maintenance", () => {
 it("shows only a future estimate, with no percentage", () => {
  expect(maintenanceDisplay({enabled:true, expectedReadyAt:"2026-12-15T11:00:00Z"}, now)).toEqual({expectedReadyAt:now + 3600000});
 });
 it("does not invent missing or elapsed reopening estimates", () => {
  for (const expectedReadyAt of [null, "invalid", "2026-12-15T09:00:00Z"]) expect(maintenanceDisplay({enabled:true, expectedReadyAt}, now)).toEqual({expectedReadyAt:null});
 });
 it("keeps owner, auth and paid-order return paths reachable", () => {
  for (const path of ["/admin", "/admin/maintenance", "/login", "/verify-email", "/reset-password", "/payment-success", "/payment-failed"]) expect(maintenanceExempt(path)).toBe(true);
 });
 it("covers every ordinary page without look-alike bypasses", () => {
  for (const path of ["/", "/services/vo2-max", "/checkout", "/tools", "/admin-fake", "/login/fake"]) expect(maintenanceExempt(path)).toBe(false);
 });
});
