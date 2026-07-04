# SEO + performance hardening plan

The ask is broad — here's a realistic scope split into what I **can** ship in the codebase vs. what is **platform-controlled** and not fixable from app code.

---

## What I'll ship (codebase changes)

### 1. Per-route head audit (all pages, all locales)
Audit every route in `src/App.tsx` and confirm each renders:
- one `<H1>` (no duplicates, no missing)
- `<title>` 50–60 chars
- `<meta description>` 140–160 chars
- self-referencing `<link rel="canonical">`
- localized via `i18n` for EN / DE / NL / PL

Routes to cover: `/`, `/areas-of-expertise`, `/view-plans`, `/categories/*`, `/services/*` (10), `/guides/vo2-max`, `/reviews`, `/terms`, `/cookies`, `/imprint`, `/login`, `/verify-email`, `/reset-password`, `/unsubscribe`, `/404`.

Any page missing a `<SEO>` component or with a hardcoded English title/description gets fixed. Character-length regression test added to `src/test/seo.perLocale.test.tsx`.

### 2. Content expansion (homepage + top landing pages to ~800 words)
Expand copy on the 4 highest-value pages, keeping the existing design intact:
- `/` (Index)
- `/areas-of-expertise`
- `/services/gym-training` (top backlink target)
- `/categories/football-training`

Each expansion: adds 2–3 semantic `<H2>`/`<H3>` sections with substantive body copy (~200–300 extra words), all wired through the i18n JSON so DE/NL/PL get the same length.

### 3. Sitemap + robots verification
- Confirm `public/sitemap.xml` lists every public route (currently a static file).
- Confirm `public/robots.txt` allows crawlers and points to sitemap. Both already exist — I'll diff them against the current router and patch gaps.
- Add `hreflang` alternates to sitemap entries for the 4 locales.

### 4. Structured data pass
- Every service page gets `Service` JSON-LD (some already do).
- Homepage: `LocalBusiness` + `WebSite` + `Organization` (already present, will verify).
- Guide page: `Article` + `FAQPage` (already present).
- Add `BreadcrumbList` to service + category pages for richer SERP display.

### 5. Lighthouse mobile follow-ups
- Fix logo intrinsic size (512 → 384) — small perf win.
- Add `<meta http-equiv="Content-Security-Policy">` with a report-only-style policy in the HTML (this is the only CSP surface app code controls; see caveat below).
- Drop the unused Roboto 300 weight from font import (already done last turn — verify).

### 6. Google Business / Maps
Add `LocalBusiness` schema improvements: `geo` coordinates, `openingHours`, service catalog. This helps Google Maps + local pack surfaces. (Actual Google Business Profile listing is a manual step outside code — I'll list what you need to do.)

---

## What I cannot fix from app code (platform-controlled)

Be honest: these Lighthouse "Best Practices" items require HTTP response headers, which Lovable hosting sets — not app code:

- **HSTS `Strict-Transport-Security`** header
- **COOP `Cross-Origin-Opener-Policy`** header
- **X-Frame-Options / CSP `frame-ancestors`** (clickjacking)
- **CSP in enforcement mode** (only report-only via `<meta>` from app code)
- **HTTPS redirect enforcement** — already handled by Lovable hosting (valorform.com serves HTTPS)

I'll document these as "hosting-layer items" so you can raise them with Lovable support if you need the Lighthouse Best Practices score to hit 100.

### The Semrush "23/100" scan
That scan reports "no title, no favicon, no HTTPS, no doctype, no lang, no canonical, 0 words" — all of which the site clearly has (verified in `index.html`). It almost certainly hit a JS-blocked crawl of the preview URL or an error page, not the live site. I'll re-run Semrush **domain analysis** on `valorform.com` from the built-in tools to give you a real, current baseline instead of trusting that 23 score. You'll need to re-trigger the Semrush Site Audit yourself once changes are live.

---

## Order of work

1. Route-by-route head audit + fixes (biggest SEO win)
2. Sitemap/robots/hreflang verification
3. Content expansion on the 4 landing pages (i18n included)
4. Structured data pass (BreadcrumbList on services/categories)
5. Meta-CSP + logo sizing + font weight cleanup
6. Run Semrush `domain_analysis` + `top_pages` on `valorform.com` for a real baseline
7. Document the platform-controlled items you'd need Lovable support for

This will take one turn per numbered block to keep changes reviewable — approve and I'll start with block 1.
