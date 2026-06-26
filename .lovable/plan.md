Your request bundles ~12 distinct workstreams. Before I touch anything I need confirmation on several conflicts with what's already shipped, plus a few hard blockers, because building it literally would regress current functionality.

## Conflicts with the current site

1. **"science-backed personal training and performance coaching" as the only H1**
   The homepage H1 is already localized through i18n (DE/NL/PL). Forcing one English string hard-codes English on every locale and breaks the i18n parity tests we just stabilised. Proposal: keep i18n, set the **English** value to your exact string, mirror it in DE/NL/PL.

2. **New routes /services/personal-training, /services/athletic-performance, /services/football-training, /services/sports-nutrition, /services/lactate-vo2-testing**
   We already have: `/services/gym-training`, `/services/nutrition`, `/services/football-training`, `/services/lactate-test`, `/services/vo2-max`, plus category pages `/categories/athletic-training` etc. Creating parallel routes would duplicate content (an SEO negative, not positive) and split internal link equity.
   Proposal: instead of duplicating, **add canonical alias redirects** (`/services/personal-training` → `/services/gym-training`, `/services/athletic-performance` → `/categories/athletic-training`, `/services/sports-nutrition` → `/services/nutrition`, `/services/lactate-vo2-testing` → a new combined hub) and upgrade the existing pages' H1/meta to your target keywords.

3. **Rename `/what-are-we-doing` → `/areas-of-expertise` with 301**
   Lovable hosting is a static SPA — there is no server-side 301 redirect. Best we can do is a **client-side `<Navigate replace>`** from the old path to the new one (search engines treat this as a soft redirect). I'll do that and update every internal link + sitemap. Want to proceed knowing the redirect is client-side, not a true 301?

4. **LocalBusiness with placeholders `[Insert Your Phone]`, `[Insert Street Address]`**
   I will not ship literal `[Insert ...]` placeholders — Google flags them as invalid structured data. I need the real values, or I'll keep the existing LocalBusiness block (Munich, Bavaria, DE, no phone) which already validates.
   **Please paste:** street address, postal code, city (Munich?), phone (+49 ...), and confirm `SportsClub` vs `ExerciseGym`.

5. **Cache-Control `max-age=31536000, immutable`**
   Lovable hosting sets cache headers — there are no `_headers` / `netlify.toml` / `vercel.json` files you can edit. Vite already fingerprints JS/CSS so they're cached aggressively by default. I'll skip this item unless you tell me you've moved to a host that accepts header config.

6. **404 page with "noindex, follow"**
   We already have `src/pages/NotFound.tsx`. I'll redesign it with branded links to Homepage + key services and add the noindex meta. Confirmed.

7. **"Fix all SEO issues" + "Fix all security issues"**
   I'll run the security scanner and SEO scanner and address whatever they surface — separate from the content work above.

## What I'll build (assuming you say "go")

**SEO metadata**
- `index.html`: title, description, robots=index,follow, canonical https://valorform.com/, FAQPage JSON-LD on homepage, LocalBusiness JSON-LD updated (pending your address/phone).
- `SEO.tsx`: already forces `https://valorform.com` base — verify and lock.
- Homepage H1 updated (i18n-aware), H2/H3 sub-sections re-tagged with keywords (lactate & VO2 max testing, sports nutrition, body composition).

**Routes & sitemap**
- New combined `/services/lactate-vo2-testing` hub page.
- Alias redirects: `/services/personal-training` → gym-training, `/services/athletic-performance` → categories/athletic-training, `/services/sports-nutrition` → nutrition.
- New `/areas-of-expertise` route + client-side redirect from `/what-are-we-doing`. Update Nav, Footer, internal links, sitemap.
- Regenerate `public/sitemap.xml` with the new paths, weekly/1.0 home, monthly/0.8 inner. Keep hreflang alternates.

**FAQ JSON-LD**
- Add FAQPage schema to homepage (top FAQs) and `/areas-of-expertise`.

**Footer cross-linking**
- Add Services nav block with the 4 canonical service links (or alias paths).
- Add one cross-link sentence inside each service page body.

**Images**
- Audit every `<img>`: add descriptive alt text, `loading="lazy"` except hero/LCP images.

**i18n leftover-English audit**
- Sweep DE/NL/PL meta titles, descriptions, headings on remaining pages; fix any English strings.

**Core Web Vitals**
- Route code-splitting via `React.lazy` for non-critical routes.
- Add `font-display: swap` to Roboto link (already swap — verify).
- Defer non-critical third-party scripts.
- Confirm CLS via Playwright run.

**404 page**
- Redesign NotFound.tsx with brand styling, links to Home / Personal Training / Football Training, `<meta name="robots" content="noindex, follow">` via Helmet.

**Scanners**
- Run security scan, address findings. Run SEO scan, mark fixes.

## Before I start, I need from you

1. **Confirm the redirect approach** for `/what-are-we-doing` → `/areas-of-expertise` is client-side (not a true 301).
2. **Confirm the alias approach** for the 5 new service routes (redirects to existing pages, not duplicates).
3. **LocalBusiness real values**: street, postal code, city, phone, SportsClub vs ExerciseGym.
4. **Confirm I can override the English H1** to "science-backed personal training and performance coaching" (DE/NL/PL get translated equivalents).
5. **Confirm skipping** the host-level Cache-Control item (no edit surface on Lovable hosting).

Reply "go" with answers to 3 and 4, plus any tweaks on 1/2/5, and I'll execute end-to-end.