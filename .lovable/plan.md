# Plan: SSR migration, domain authority roadmap, recrawl walkthrough

Three items, wildly different scopes. Doing them in one turn is not realistic — the SSR piece alone is a multi-day rewrite. Below is how I'd sequence them.

---

## 1. SSR migration (biggest item — needs your go-ahead on approach)

**Current state:** Vite + React SPA, ~80 routes, `BrowserRouter`, react-helmet-async, Supabase auth/cart/i18n, dozens of admin dashboards, edge-function flows, custom Vite plugins (async CSS, MCP, lovable-tagger).

**Honest tradeoff:** Googlebot already renders and indexes this site (last inspection: PASS, "Submitted and indexed"). SSR's real wins here are (a) accurate per-page social previews for LinkedIn/Slack/Facebook, and (b) faster FCP on slow devices. It will **not** meaningfully move Google rankings on top of what you already have.

**Recommended approach — Vike (formerly vite-plugin-ssr), not TanStack Start:**
- Vike layers onto the existing Vite config. TanStack Start requires switching router + build entirely, which would break MCP plugin, async-CSS plugin, and the 80-route `<Routes>` tree.
- Keep `react-router-dom` on the client; Vike handles the server render + hydration.
- Deploy target: a Node runtime. Lovable Cloud (Supabase) does not host a Node SSR server — you'd need Vercel/Netlify/Render/Fly. **Publishing via Lovable would no longer serve the SSR build.** This is the blocker most users don't realize until deploy day.

**Scope (rough):**
1. Add Vike + `@vitejs/plugin-react` SSR entry (`renderer/_default.page.server.tsx`, `_default.page.client.tsx`).
2. Replace `main.tsx` bootstrap with Vike's client entry; move HelmetProvider into the renderer.
3. Wrap every data fetch that runs during render (Supabase session, i18n init, currency) in SSR-safe guards — `window`/`localStorage` access breaks SSR immediately, and this codebase has a lot of it.
4. Fix ~40+ `useEffect`/`window`-dependent components (cart hydration, cookie consent, welcome popup, language detector, etc.) so they render a stable shell on the server.
5. Route-by-route: swap `<Helmet>` head tags to Vike's `<head>` hook so they land in the initial HTML.
6. Update deploy pipeline (new host, env vars, build command).
7. Re-run the full test suite (SEO regression, i18n parity, security gate) — many tests assume jsdom SPA.

**Estimated effort:** 2–4 full agent days of iteration, with likely regressions in cart/auth/i18n during migration. I'd recommend doing this on a branch, not on `main`.

**Decision I need from you before starting:**
- (a) Proceed with Vike + external host (you accept losing Lovable's publish button for this project), or
- (b) Static prerender only (SSG) of the public marketing routes — much smaller change, keeps Lovable hosting, gives bots real HTML on the routes that matter, leaves auth/admin as SPA. This is what I'd recommend for your goals.
- (c) Skip SSR entirely — Googlebot indexes you fine today.

---

## 2. Domain authority roadmap

I'll create `docs/DOMAIN_AUTHORITY_PLAN.md` containing:
- Baseline metrics to capture (Semrush AS, referring domains, DR).
- Backlink target list (Munich fitness directories, sports-science publications, athlete guest posts, podcast appearances).
- Content-led link magnets (VO2 max guide already exists — expand into a pillar; add lactate testing explainer, periodization guide).
- Digital PR angles (case studies, local Munich press, HARO/Qwoted queries to answer).
- Monthly cadence + KPIs (referring domains/mo, DR delta).
- What to avoid (PBNs, paid link farms — will get you penalized).

This is a doc, not code. Execution happens off-platform.

---

## 3. Homepage recrawl — step-by-step

Google's public API does not expose "Request Indexing" for regular sites. You do it manually:

1. Open https://search.google.com/search-console
2. Select property `valorform.com`
3. Top search bar → paste `https://valorform.com/` → Enter
4. Wait for URL Inspection to load → click **"Request Indexing"**
5. Repeat for any other priority URL (max ~10/day per property)

Sitemap resubmit (already done via API earlier) is the automated equivalent.

---

## What I'll do next turn if you approve

Tell me **(a) / (b) / (c)** for the SSR item. I'll then:
- Execute whichever SSR path you pick (or skip).
- Write `docs/DOMAIN_AUTHORITY_PLAN.md`.
- The recrawl steps above are for you to click through — nothing for me to code.
