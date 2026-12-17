import { describe, expect, it } from "vitest";
import { getTool } from "@/lib/tools/registry";

describe("training-load-calculator", () => {
  it("returns session load and an estimated weekly total only", () => {
    const calculator = getTool("training-load-calculator");
    expect(calculator).toBeDefined();

    const output = calculator!.compute({ duration: 90, rpe: 7, weeklySessions: 4 });

    expect(output.results).toEqual([
      { labelKey: "sessionLoad", value: "630", unit: "AU" },
      { labelKey: "weeklyLoad", value: "2520", unit: "AU" },
    ]);
    expect(output.adviceKey).toBe("summary");
  });
});
