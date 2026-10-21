/**
 * Repo-wide hardcoded-German scan for the local landing routes.
 *
 * Fails CI (exit 1) if a German-only location label or UI string appears in
 * the EN / PL / NL translations used by the local landing pages, or if a
 * German string is hardcoded in the local-landing source outside the
 * intentional German long-form article body (lang="de").
 *
 * Run: `bun run seo:scan-de`
 */
import { readFileSync } from "fs";
import { resolve } from "path";

type Json = Record<string, any>;

const LANGS = ["en", "pl", "nl"] as const;

/** Namespaces of the locale files that back the local landing routes. */
const NAMESPACES = ["localLanding", "footer.localOffers"];

/**
 * German-only strings. "München" alone is deliberately NOT listed: it is the
 * correct exonym in Dutch too. Only German-specific compounds/word forms.
 */
const GERMAN_MARKERS = [
  "München Ost",
  "Muenchen Ost",
  "Startseite",
  "Häufig gestellte Fragen",
  "Kostenloses Erstgespräch",
  "Weitere lokale Angebote",
  "Leistungsdiagnostik",
  "Laktattest",
  "Laktatschwelle",
  "Ausdauer",
  "buchen",
  "Trainingsplan",
];

/**
 * Source files that render locale-aware local landing routes.
 * `src/pages/PersonalTrainerMunich.tsx` is intentionally German-only local
 * SEO copy (same rationale as the lang="de" BODY block) and is excluded.
 */
const SOURCE_FILES = ["src/pages/LocalLanding.tsx"];


function load(lang: string): Json {
  return JSON.parse(readFileSync(resolve(`src/i18n/locales/${lang}.json`), "utf8"));
}

function pick(obj: Json, path: string): unknown {
  return path.split(".").reduce<any>((acc, k) => (acc == null ? acc : acc[k]), obj);
}

function flatten(value: unknown, prefix: string, out: Record<string, string>) {
  if (typeof value === "string") {
    out[prefix] = value;
  } else if (value && typeof value === "object") {
    for (const [k, v] of Object.entries(value as Json)) {
      flatten(v, prefix ? `${prefix}.${k}` : k, out);
    }
  }
}

let failures = 0;

for (const lang of LANGS) {
  const dict = load(lang);
  const flat: Record<string, string> = {};
  for (const ns of NAMESPACES) flatten(pick(dict, ns), ns, flat);

  for (const [key, text] of Object.entries(flat)) {
    const hits = GERMAN_MARKERS.filter((m) => text.includes(m));
    if (hits.length) {
      failures++;
      console.error(`✗ [${lang}] ${key}: German string(s) ${hits.join(", ")} → "${text}"`);
    }
  }
}

/** Strip the German long-form body (BODY constant) before scanning source. */
for (const file of SOURCE_FILES) {
  let src: string;
  try {
    src = readFileSync(resolve(file), "utf8");
  } catch {
    continue;
  }
  const cleaned = src.replace(/const BODY[\s\S]*?\n};\n/, "").replace(/lang="de"/g, "");
  cleaned.split("\n").forEach((line, i) => {
    // Only literal strings inside JSX/TS, ignore comments and slugs.
    if (line.trim().startsWith("*") || line.trim().startsWith("//")) return;
    const hits = GERMAN_MARKERS.filter(
      (m) => line.includes(`"${m}`) || line.includes(`>${m}`) || line.includes(` ${m} `),
    );
    if (hits.length) {
      failures++;
      console.error(`✗ ${file}:${i + 1} hardcoded German: ${hits.join(", ")}`);
    }
  });
}

if (failures) {
  console.error(`\n${failures} hardcoded-German issue(s) found on local landing routes.`);
  process.exit(1);
}
console.log("✓ No hardcoded German labels on EN / PL / NL local landing routes.");
