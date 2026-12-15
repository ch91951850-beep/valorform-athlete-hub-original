import { describe, it, expect } from "vitest";
import { hasSessionHint } from "@/lib/backend";

const sources = import.meta.glob("/src/**/*.{ts,tsx}", { query: "?raw", import: "default", eager: true }) as Record<string, string>;

/** Follows static imports only: these are the files every visitor downloads. */
function alwaysLoaded(entry: string): Set<string> {
  const seen = new Set<string>();
  const resolve = (from: string, spec: string): string | null => {
    let base: string;
    if (spec.startsWith("@/")) base = "/src/" + spec.slice(2);
    else if (spec.startsWith(".")) base = new URL(spec, "file://" + from).pathname;
    else return null;
    for (const ext of ["", ".ts", ".tsx", "/index.ts", "/index.tsx"]) if (sources[base + ext] !== undefined) return base + ext;
    return null;
  };
  const walk = (file: string) => {
    if (seen.has(file)) return;
    seen.add(file);
    const re = /^\s*(?:import|export)\s(?!type\s)[^;]*?from\s+["']([^"']+)["']|^\s*import\s+["']([^"']+)["']/gm;
    for (const m of sources[file].matchAll(re)) {
      const next = resolve(file, m[1] ?? m[2]);
      if (next) walk(next);
    }
  };
  walk(entry);
  return seen;
}

const storage = (keys: string[]) => ({ length: keys.length, key: (i: number) => keys[i] ?? null });

describe("account code loads only when it is needed", () => {
  it("no file every visitor downloads imports the account library", () => {
    const files = alwaysLoaded("/src/main.tsx");
    expect(files.size).toBeGreaterThan(50);
    const offenders = [...files].filter((f) =>
      /from\s+["']@\/integrations\/supabase\/client["']/.test(sources[f]) ||
      /^\s*import\s+(?!type\s)[^;]*from\s+["']@supabase\//m.test(sources[f]),
    );
    expect(offenders).toEqual([]);
  });

  it("a visitor with nothing stored is treated as signed out without loading it", () => {
    expect(hasSessionHint(storage([]))).toBe(false);
    expect(hasSessionHint(storage(["valorform_cart", "cookie-consent", "i18nextLng"]))).toBe(false);
  });

  it("a stored sign-in makes the account check run", () => {
    expect(hasSessionHint(storage(["valorform_cart", "sb-abc123-auth-token"]))).toBe(true);
    expect(hasSessionHint(storage(["sb-abc123-auth-token-code-verifier"]))).toBe(true);
  });
});
