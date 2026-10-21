/**
 * Automated language-purity verification for DE / EN / PL / NL.
 *
 * `i18n-check.ts` proves every key EXISTS in every locale. This script proves
 * every value is actually IN that locale's language, so a build can never ship
 * a page that shows English (or German) text to a Polish or Dutch visitor.
 *
 * Two failure classes are detected:
 *  1. Untranslated copy — a non-EN value byte-identical to the EN value while
 *     being long enough that a coincidence is implausible (short labels like
 *     "Email", "VO2max", "Personal Training" are legitimately identical).
 *  2. Wrong-language leakage — marker words that only exist in another
 *     language appearing as standalone words in a locale's value.
 *
 * Run: `bun run i18n:verify` (also part of `bun run ci:check`).
 */
import { readFileSync } from "fs";
import { resolve } from "path";

const LANGS = ["en", "de", "nl", "pl"] as const;
type Lang = (typeof LANGS)[number];

/** Standalone words that are unmistakable evidence of a given language. */
const MARKERS: Record<Lang, string[]> = {
  en: ["the", "your", "with", "and", "training session", "we offer", "you will"],
  de: ["und", "für", "dein", "deine", "mit", "der", "die", "das", "nicht", "wird"],
  nl: ["het", "een", "jouw", "je", "met", "wij", "voor", "wordt"],
  pl: ["twoje", "twój", "oraz", "dla", "jest", "który", "wszystkie", "trening"],
};

/** Words shared between languages that must never count as evidence. */
const AMBIGUOUS = new Set(["mit", "der", "die", "das", "je", "we", "training", "trening", "dla"]);

/**
 * Key prefixes intentionally exempt: brand names, technical identifiers and
 * the deliberately German local-SEO copy on the Munich landing pages.
 */
const EXEMPT_PREFIXES = [
  "localLanding.pages.",
  "footer.localOffers.",
  "brand.",
  "meta.",
];

/** Values below this length are labels where cross-locale identity is normal. */
const MIN_IDENTICAL_LENGTH = 40;

type Flat = Record<string, string>;

function flatten(obj: Record<string, unknown>, prefix = ""): Flat {
  const out: Flat = {};
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (Array.isArray(v)) {
      v.forEach((item, i) => {
        if (item && typeof item === "object") Object.assign(out, flatten(item as any, `${key}.${i}`));
        else if (typeof item === "string") out[`${key}.${i}`] = item;
      });
    } else if (v && typeof v === "object") {
      Object.assign(out, flatten(v as Record<string, unknown>, key));
    } else if (typeof v === "string") {
      out[key] = v;
    }
  }
  return out;
}

const load = (l: Lang) =>
  flatten(JSON.parse(readFileSync(resolve(`src/i18n/locales/${l}.json`), "utf8")));

const data = Object.fromEntries(LANGS.map((l) => [l, load(l)])) as Record<Lang, Flat>;

const exempt = (key: string) => EXEMPT_PREFIXES.some((p) => key.startsWith(p));

function words(value: string): Set<string> {
  return new Set(
    value
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s]/gu, " ")
      .split(/\s+/)
      .filter(Boolean),
  );
}

const problems: string[] = [];

for (const lang of LANGS) {
  const flat = data[lang];
  for (const [key, value] of Object.entries(flat)) {
    if (exempt(key) || value.length < 12) continue;

    // 1. untranslated (identical to English) long-form copy
    if (lang !== "en" && data.en[key] === value && value.length >= MIN_IDENTICAL_LENGTH) {
      problems.push(`${lang.toUpperCase()} ${key} — identical to EN (untranslated): "${value.slice(0, 70)}…"`);
      continue;
    }

    // 2. wrong-language markers
    const w = words(value);
    for (const other of LANGS) {
      if (other === lang) continue;
      const hits = MARKERS[other].filter(
        (m) => !AMBIGUOUS.has(m) && (m.includes(" ") ? value.toLowerCase().includes(m) : w.has(m)),
      );
      // Two independent markers are required to avoid loanword false positives.
      if (hits.length >= 2) {
        problems.push(
          `${lang.toUpperCase()} ${key} — looks like ${other.toUpperCase()} (${hits.join(", ")}): "${value.slice(0, 70)}…"`,
        );
        break;
      }
    }
  }
}

console.log(`\ni18n language-purity verification (${LANGS.join(" / ").toUpperCase()})\n`);
if (problems.length === 0) {
  console.log(`PASS: no untranslated or wrong-language strings found.`);
} else {
  for (const p of problems) console.log(`  ✗ ${p}`);
  console.error(`\nFAIL: ${problems.length} language issues found.`);
  process.exit(1);
}
