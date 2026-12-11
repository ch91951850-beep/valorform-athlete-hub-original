import { describe, it, expect } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";

const read = (p: string) => readFileSync(resolve(process.cwd(), p), "utf8");

// Rule: the site must render in Firefox/Chromium even when a host or cache
// delivers a Trusted Types header. Enforcing it crashed every page.
describe("Trusted Types cannot crash the site", () => {
  const headerFiles = ["public/_headers", "netlify.toml", "android/public/_headers", "android/netlify.toml"];

  it.each(headerFiles.filter((f) => existsSync(resolve(process.cwd(), f))))(
    "%s does not enforce Trusted Types",
    (file) => {
      expect(read(file)).not.toContain("require-trusted-types-for");
    },
  );

  it.each(["index.html", "android/index.html"])(
    "%s installs the default policy before any other script",
    (file) => {
      const html = read(file);
      const policy = html.indexOf("tt.createPolicy('default'");
      const firstOtherScript = html.indexOf("window.__valorformScriptURL__");
      expect(policy).toBeGreaterThan(-1);
      expect(policy).toBeLessThan(firstOtherScript);
      expect(html).not.toContain("require-trusted-types-for 'script';");
    },
  );
});
