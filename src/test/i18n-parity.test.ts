/**
 * Verifies key parity across required locales by reusing the same logic
 * as the CI script (scripts/i18n-check.ts).
 */
import { describe, it, expect } from "vitest";
import en from "@/i18n/locales/en.json";
import de from "@/i18n/locales/de.json";
import nl from "@/i18n/locales/nl.json";

type Json = Record<string, unknown>;

function flatten(obj: Json, prefix = ""): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === "object" && !Array.isArray(v)) {
      Object.assign(out, flatten(v as Json, key));
    } else if (typeof v === "string") {
      out[key] = v;
    }
  }
  return out;
}

const flatEn = flatten(en as Json);
const flatDe = flatten(de as Json);
const flatNl = flatten(nl as Json);
const baseKeys = Object.keys(flatEn);

describe("i18n key parity (DE / EN / NL)", () => {
  it("DE locale contains every EN key", () => {
    const missing = baseKeys.filter((k) => !(k in flatDe));
    expect(missing, `Missing DE keys:\n${missing.join("\n")}`).toEqual([]);
  });

  it("NL locale contains every EN key", () => {
    const missing = baseKeys.filter((k) => !(k in flatNl));
    expect(missing, `Missing NL keys:\n${missing.join("\n")}`).toEqual([]);
  });

  it("NL navigation translates 'Newsletter' (not raw English)", () => {
    expect(flatNl["nav.newsletter"]).toBe("Nieuwsbrief");
  });

  it("NL navigation translates 'Case Study'", () => {
    expect(flatNl["nav.caseStudy"]).toBe("Praktijkvoorbeeld");
  });

  it("DE uses 'Individualtraining' (not 'Einzelcoaching') everywhere", () => {
    const offenders = Object.entries(flatDe).filter(([, v]) => /Einzelcoaching/i.test(v));
    expect(offenders, `DE strings still using 'Einzelcoaching':\n${offenders.map(([k]) => k).join("\n")}`).toEqual([]);
  });

  it("DE football coaching label is 'Fußball Individualtraining'", () => {
    expect(flatDe["viewPlans.footballTraining"]).toBe("Fußball Individualtraining");
    expect(flatDe["services.footballTraining"]).toBe("Fußball Individualtraining");
  });

  it("DE athletic training label is 'Athletiktraining'", () => {
    expect(flatDe["services.athleticTraining"]).toBe("Athletiktraining");
    expect(flatDe["viewPlans.athleticIndividualCoaching"]).toBe("Athletiktraining");
  });
});
