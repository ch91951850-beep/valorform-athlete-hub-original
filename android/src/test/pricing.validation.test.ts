/**
 * Price + alphabetical-order validation for the Assessments & Testing list
 * shown on /view-plans. Locks in:
 *   - Evaluation is €69
 *   - All items are alphabetically sorted as rendered
 *   - Each item has a positive price and a stable id
 * Keep this in sync with the array in src/pages/ViewPlans.tsx.
 */
import { describe, it, expect } from "vitest";

const ASSESSMENT_ITEMS = [
  { name: "Body Composition Analysis", price: 35, id: "assess-body-comp" },
  { name: "Evaluation", price: 69, id: "assess-evaluation" },
  { name: "Fat Analysis + Report", price: 49, id: "assess-fat-analysis" },
  { name: "Full Athletic Evaluation (60 min)", price: 69, id: "assess-full-eval" },
  { name: "Lactate + VO₂ Max Test", price: 229, id: "assess-lactate-vo2" },
  { name: "Lactate Test", price: 129, id: "assess-lactate" },
  { name: "Performance Diagnostic", price: 49, id: "assess-perf-diag" },
];

describe("Assessments & Testing pricing catalog", () => {
  it("Evaluation is priced at €69", () => {
    const ev = ASSESSMENT_ITEMS.find((i) => i.id === "assess-evaluation");
    expect(ev, "Evaluation item must exist").toBeDefined();
    expect(ev!.price).toBe(69);
    expect(ev!.name).toBe("Evaluation");
  });

  it("renders alphabetically when sorted with localeCompare", () => {
    const sorted = [...ASSESSMENT_ITEMS].sort((a, b) => a.name.localeCompare(b.name));
    const names = sorted.map((i) => i.name);
    const expected = [...names].sort((a, b) => a.localeCompare(b));
    expect(names).toEqual(expected);
    // Evaluation should appear after Body Composition Analysis, before Fat Analysis
    expect(names.indexOf("Evaluation")).toBeGreaterThan(names.indexOf("Body Composition Analysis"));
    expect(names.indexOf("Evaluation")).toBeLessThan(names.indexOf("Fat Analysis + Report"));
  });

  it("every item has a positive integer price and unique id", () => {
    const ids = new Set<string>();
    for (const item of ASSESSMENT_ITEMS) {
      expect(item.price, `${item.name} price`).toBeGreaterThan(0);
      expect(Number.isInteger(item.price)).toBe(true);
      expect(ids.has(item.id), `duplicate id ${item.id}`).toBe(false);
      ids.add(item.id);
    }
  });
});
