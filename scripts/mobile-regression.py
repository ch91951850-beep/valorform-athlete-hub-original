#!/usr/bin/env python3
"""
Mobile layout regression check.

For every service page in every supported locale, asserts:
  1. No horizontal overflow (documentElement.scrollWidth <= viewport width).
  2. Every price element (.text-4xl.font-bold.text-primary and [data-price])
     renders on a single line — number and currency stay together.

Run:
  python3 scripts/mobile-regression.py

Requires the dev server on http://localhost:8080 (default Vite port used
by this project) and the bundled Playwright Chromium.
"""
import asyncio
import os
import sys
from playwright.async_api import async_playwright

BASE = os.environ.get("BASE_URL", "http://localhost:8080")
LOCALES = ["en", "de", "pl", "nl"]
SLUGS = [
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
]
VIEWPORTS = [
    {"width": 360, "height": 800},  # Small Android
    {"width": 390, "height": 844},  # iPhone 12/13/14
    {"width": 430, "height": 932},  # iPhone 15 Pro Max
    {"width": 768, "height": 1024}, # iPad portrait / small tablet
]

PRICE_WRAP_JS = """
() => {
  const els = [...document.querySelectorAll('.text-4xl.font-bold.text-primary, [data-price]')];
  const bad = [];
  for (const el of els) {
    const cs = getComputedStyle(el);
    const lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.2;
    const h = el.getBoundingClientRect().height;
    if (h > lh * 1.6) {
      bad.push({ text: (el.textContent||'').trim().slice(0,40), h, lh });
    }
  }
  return bad;
}
"""

async def main():
    failures = []
    total = 0
    async with async_playwright() as pw:
        browser = await pw.chromium.launch(headless=True)
        for vp in VIEWPORTS:
            ctx = await browser.new_context(viewport=vp, device_scale_factor=2)
            page = await ctx.new_page()
            label = f"{vp['width']}x{vp['height']}"
            for lang in LOCALES:
                for slug in SLUGS:
                    total += 1
                    url = f"{BASE}/services/{slug}?lng={lang}"
                    try:
                        await page.goto(url, wait_until="networkidle", timeout=30_000)
                        await page.wait_for_timeout(200)
                        sw = await page.evaluate("() => document.documentElement.scrollWidth")
                        if sw > vp["width"] + 1:
                            failures.append(f"[{label}][{lang}] {slug}: horizontal overflow scrollWidth={sw} > {vp['width']}")
                        wrapped = await page.evaluate(PRICE_WRAP_JS)
                        for w in wrapped:
                            failures.append(f"[{label}][{lang}] {slug}: price '{w['text']}' wraps (h={w['h']:.0f} lh={w['lh']:.0f})")
                    except Exception as e:
                        failures.append(f"[{label}][{lang}] {slug}: navigation error — {e}")
            await ctx.close()
        await browser.close()

    if failures:
        print(f"\n✗ Mobile regression failures ({len(failures)} / {total} checks):\n")
        for f in failures:
            print("  " + f)
        sys.exit(1)
    print(f"\n✓ Mobile regression passed for {total} viewport/locale/page combos.")

asyncio.run(main())

