import { describe, expect, it } from "vitest";
import de from "@/i18n/locales/de.json";
import en from "@/i18n/locales/en.json";
import nl from "@/i18n/locales/nl.json";
import pl from "@/i18n/locales/pl.json";
import { ALL_SHOWN_PRICES, TEST_PRICES } from "@/data/prices";
import { SERVICE_FACTS } from "@/data/serviceFacts";
import { FOOTBALL_SESSION_EUR } from "@/lib/stripePrices";
import { FOOTBALL_PACKS } from "@/data/prices";

/** Every "129 €" / "€129" / "€ 129" amount in a translation tree, with its key. */
function euroAmounts(tree: unknown, path = ""): { key: string; amount: number }[] {
  if (typeof tree === "string") {
    return Array.from(tree.matchAll(/(\d[\d.,]*)\s?€|€\s?(\d[\d.,]*)/g)).map((m) => ({
      key: path,
      amount: Number((m[1] ?? m[2]).replace(/[.,]$/, "").replace(/[.,](?=\d{3})/g, "")),
    }));
  }
  if (tree && typeof tree === "object") {
    return Object.entries(tree).flatMap(([k, v]) => euroAmounts(v, path ? `${path}.${k}` : k));
  }
  return [];
}

describe("one price everywhere", () => {
  it.each([["de", de], ["en", en], ["nl", nl], ["pl", pl]] as const)("%s texts only mention prices from the price list", (_lang, tree) => {
    const wrong = euroAmounts(tree).filter((e) => !ALL_SHOWN_PRICES.includes(e.amount));
    expect(wrong).toEqual([]);
  });

  it.each([["de", de], ["en", en], ["nl", nl], ["pl", pl]] as const)("%s texts carry no pound prices", (_lang, tree) => {
    const pounds: string[] = [];
    const walk = (v: unknown, p: string) => {
      if (typeof v === "string") { if (/£\s?\d/.test(v)) pounds.push(p); }
      else if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) walk(x, p ? `${p}.${k}` : k);
    };
    walk(tree, "");
    expect(pounds).toEqual([]);
  });

  it("service facts and football sessions use the price list", () => {
    expect(SERVICE_FACTS.lactate.price).toBe(TEST_PRICES.lactate);
    expect(SERVICE_FACTS.vo2.price).toBe(TEST_PRICES.vo2);
    expect(SERVICE_FACTS.diagnostic.price).toBe(TEST_PRICES.perfDiag);
    expect(SERVICE_FACTS.football.priceFrom).toBe(FOOTBALL_PACKS.solo[0].price);
    for (const key of ["solo", "dual", "trio", "striker"] as const) {
      expect(FOOTBALL_PACKS[key][0].price).toBe(FOOTBALL_SESSION_EUR[key]);
    }
  });
});
