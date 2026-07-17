/**
 * Mobile layout regression check.
 *
 * For every service page, in every supported locale, asserts:
 *  1. No horizontal overflow (document width <= viewport width + 1px).
 *  2. Every price element (matched by `.text-4xl.font-bold.text-primary`
 *     and any `[data-price]` node) renders on a single line — the
 *     number and currency stay together.
 *
 * Run:
 *   node scripts/mobile-regression.mjs
 *
 * Requires the dev server on http://localhost:8080 and Playwright's
 * bundled Chromium (already installed in the sandbox).
 */
import { chromium } from "playwright";

const BASE = process.env.BASE_URL || "http://localhost:8080";
const LOCALES = ["en", "de", "pl", "nl"];
const SLUGS = [
  "evaluation",
  "fat-analysis",
  "football-training",
  "full-body-weight",
  "gym-training",
  "lactate-test",
  "nutrition",
  "performance-diagnostic",
  "psychology",
  "vo2-max",
];
const VIEWPORT = { width: 390, height: 844 }; // iPhone 12/13/14

const failures = [];

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: VIEWPORT, deviceScaleFactor: 2 });
const page = await context.newPage();

for (const lang of LOCALES) {
  for (const slug of SLUGS) {
    const url = `${BASE}/services/${slug}?lng=${lang}`;
    try {
      await page.goto(url, { waitUntil: "networkidle", timeout: 30_000 });
      await page.waitForTimeout(300);

      const overflow = await page.evaluate((vw) => {
        const doc = document.documentElement;
        return { scrollWidth: doc.scrollWidth, clientWidth: doc.clientWidth, viewport: vw };
      }, VIEWPORT.width);
      if (overflow.scrollWidth > overflow.viewport + 1) {
        failures.push(`[${lang}] ${slug}: horizontal overflow — scrollWidth=${overflow.scrollWidth} > viewport=${overflow.viewport}`);
      }

      // Price single-line check: each price element must not wrap.
      const wrapped = await page.evaluate(() => {
        const els = [
          ...document.querySelectorAll(".text-4xl.font-bold.text-primary, [data-price]"),
        ];
        const bad = [];
        for (const el of els) {
          const cs = window.getComputedStyle(el);
          const lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.2;
          const h = el.getBoundingClientRect().height;
          if (h > lh * 1.6) {
            bad.push({ text: el.textContent?.trim().slice(0, 40) ?? "", height: h, lineHeight: lh });
          }
        }
        return bad;
      });
      for (const w of wrapped) {
        failures.push(`[${lang}] ${slug}: price "${w.text}" wraps (h=${w.height.toFixed(0)}px, lh=${w.lineHeight.toFixed(0)}px)`);
      }
    } catch (e) {
      failures.push(`[${lang}] ${slug}: navigation error — ${e.message}`);
    }
  }
}

await browser.close();

if (failures.length) {
  console.error(`\n✗ Mobile regression failures (${failures.length}):\n`);
  for (const f of failures) console.error("  " + f);
  process.exit(1);
} else {
  console.log(`\n✓ Mobile regression passed for ${LOCALES.length * SLUGS.length} page/locale combos.`);
}
