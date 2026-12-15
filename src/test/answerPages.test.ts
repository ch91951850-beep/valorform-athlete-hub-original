import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { ALL_SHOWN_PRICES } from "@/data/prices";

const ROOT = join(process.cwd(), "src/content/blog");
const LOCALES = ["de", "en", "nl", "pl"];
const answers = readdirSync(ROOT).filter((slug) => /category: answers/.test(readFileSync(join(ROOT, slug, "de.md"), "utf8")));

describe("answer pages", () => {
  it("has the nine question pages", () => {
    expect(answers.length).toBe(9);
  });

  it.each(answers.flatMap((slug) => LOCALES.map((l) => [slug, l] as const)))("%s (%s) is complete", (slug, locale) => {
    const raw = readFileSync(join(ROOT, slug, `${locale}.md`), "utf8");
    const body = raw.replace(/^---[\s\S]*?---/, "");
    // Long enough, sourced, reviewed, and with a way to book.
    expect(body.split(/\s+/).filter(Boolean).length).toBeGreaterThanOrEqual(540);
    expect(raw).toMatch(/reviewed: "yes"/);
    expect(body).toMatch(/pubmed\.ncbi\.nlm\.nih\.gov\/\d+\//);
    expect(body).toContain("](/contact)");
    // Only prices from the price list (sums such as 278 are worked examples of two listed prices).
    const amounts = Array.from(body.matchAll(/(\d+)\s?€|€\s?(\d+)/g)).map((m) => Number(m[1] ?? m[2]));
    expect(amounts.filter((a) => !ALL_SHOWN_PRICES.includes(a) && a !== 278)).toEqual([]);
  });
});
