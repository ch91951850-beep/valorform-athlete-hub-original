import { describe, it, expect } from "vitest";
import { searchPages, fold, type SearchPage } from "@/lib/siteSearch";

const pages: SearchPage[] = [
  {
    p: "/services/vo2-max",
    t: "VO2max-Test in München",
    d: "Messung der maximalen Sauerstoffaufnahme.",
    s: [
      ["Ablauf", "Aufwärmen, Stufentest auf dem Laufband, Auswertung der Atemgase."],
      ["Häufige Fragen", "Übernimmt die Krankenkasse die Kosten? Bitte bei der Kasse nachfragen."],
    ],
  },
  {
    p: "/services/nutrition",
    t: "Ernährungsberatung",
    d: "Individuelle Ernährung für Sportler.",
    s: [["Was Sie bekommen", "Einen Plan mit Makronährstoffen und Einkaufsliste."]],
  },
];

describe("site search", () => {
  it("finds words anywhere in the page text, not only in page names", () => {
    const hits = searchPages(pages, "Einkaufsliste");
    expect(hits).toHaveLength(1);
    expect(hits[0]).toMatchObject({ path: "/services/nutrition", heading: "Was Sie bekommen" });
    expect(hits[0].snippet).toContain("Einkaufsliste");
  });

  it("ignores case and accents", () => {
    expect(fold("Straße Ernährung Żółć")).toBe("strasse ernahrung zolc");
    expect(searchPages(pages, "ERNAHRUNG").map((h) => h.path)).toContain("/services/nutrition");
    expect(searchPages(pages, "aufwarmen")[0].heading).toBe("Ablauf");
  });

  it("needs every word of the query, in any order", () => {
    expect(searchPages(pages, "krankenkasse kosten")[0].heading).toBe("Häufige Fragen");
    expect(searchPages(pages, "kosten laufband einkaufsliste")).toHaveLength(0);
  });

  it("lets a word from the page heading combine with a word from a section", () => {
    const hits = searchPages(pages, "vo2max laufband");
    expect(hits[0]).toMatchObject({ path: "/services/vo2-max", heading: "Ablauf" });
  });

  it("finds a page whose words sit in different sections", () => {
    const hits = searchPages(pages, "atemgase krankenkasse");
    expect(hits.length).toBeGreaterThan(0);
    expect(new Set(hits.map((h) => h.path))).toEqual(new Set(["/services/vo2-max"]));
  });

  it("returns nothing for an empty query and for text that is nowhere on the site", () => {
    expect(searchPages(pages, "   ")).toEqual([]);
    expect(searchPages(pages, "zzzqqq")).toEqual([]);
  });
});
