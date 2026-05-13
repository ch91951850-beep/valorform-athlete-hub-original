/**
 * Compares i18n keys across DE / EN / NL (and PL) and prints any
 * keys missing from a non-English locale. Exits with code 1 if any
 * key is missing — wire as a CI check via `bun run i18n:check`.
 *
 * Run: `bunx tsx scripts/i18n-check.ts`
 */
import { readFileSync } from "fs";
import { resolve } from "path";

type Json = Record<string, unknown>;

const REQUIRED_LANGS = ["de", "en", "nl"] as const;
const ALL_LANGS = ["en", "de", "nl", "pl"] as const;

function load(lang: string): Json {
  return JSON.parse(
    readFileSync(resolve(`src/i18n/locales/${lang}.json`), "utf8")
  );
}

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

const flats = Object.fromEntries(
  ALL_LANGS.map((l) => [l, flatten(load(l))])
) as Record<(typeof ALL_LANGS)[number], Record<string, string>>;

const baseKeys = Object.keys(flats.en);
let missingTotal = 0;

console.log(`\ni18n key parity check (base: en, ${baseKeys.length} keys)\n`);

for (const lang of ALL_LANGS) {
  if (lang === "en") continue;
  const target = flats[lang];
  const missing = baseKeys.filter((k) => !(k in target));
  const required = REQUIRED_LANGS.includes(lang as any);
  const tag = required ? "[REQUIRED]" : "[optional]";
  if (missing.length === 0) {
    console.log(`✓ ${lang.toUpperCase()} ${tag} — complete`);
  } else {
    console.log(`✗ ${lang.toUpperCase()} ${tag} — ${missing.length} missing keys:`);
    for (const k of missing) console.log(`    - ${k}`);
    if (required) missingTotal += missing.length;
  }
}

console.log("");
if (missingTotal > 0) {
  console.error(`FAIL: ${missingTotal} missing keys across required languages.`);
  process.exit(1);
} else {
  console.log("PASS: all required locales (DE / EN / NL) are complete.");
}
