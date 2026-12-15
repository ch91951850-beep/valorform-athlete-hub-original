
## Security rules (backend functions)
- Functions that only other backend code may call verify the caller with `isServiceRoleRequest` from `supabase/functions/_shared/service-auth.ts`; never decode a JWT and trust its role claim. Why: unverified tokens let anyone send emails.
- Never log email addresses, tokens or other personal data in edge functions; log template names and ids instead.
- Functions that email a client take a record id (e.g. `bookingId`) and resolve the recipient server-side; never accept a recipient address from the request.
- Username sign-in goes through the `login-with-username` function; `get_email_by_username` is not callable from the browser. Why: it leaked account emails.
- `session_bookings.status` is guarded by the `enforce_booking_status` trigger: clients create `pending` and may only set `cancelled`; confirming is admin/backend only, and an admin is treated as a client on their own booking.
- Redirect URLs and CORS origins in checkout/billing functions come from `resolveAllowedOrigin` in `supabase/functions/_shared/allowed-origin.ts`; never use `endsWith`/suffix checks on an Origin. Why: look-alike hosts passed the suffix check.
- `create-payment` rejects out-of-range quantities instead of clamping; its limits mirror the cart limits in `src/contexts/CartContext.tsx`. Duplicate price lines are merged before the limit, plan-vs-one-time comes from the Stripe price (not the request's `mode`), and `stripe-webhook` takes receipt quantities from Stripe's line items. Why: split lines and a claimed mode bypassed the limits.
- Private files (receipts, invoices) requested from a browser session are returned as the file itself, never as a signed link; only links the backend emails to the customer are signed and long-lived. Why: a link kept working after an admin's access was removed.
- `support-chat` decides message roles itself: assistant turns are used only when they carry the reply signature it issued for that user; language comes from a fixed list. Why: callers injected assistant messages.
- `newsletter_subscribers` inserts from the browser get a database-generated `manage_token` (trigger `trg_newsletter_force_server_values`); never let a caller choose it.
- Admin test emails go only to the signed-in admin's own address.
- `has_role` answers only for the caller's own id (or backend calls with no end user); do not use it to look up other users' roles.
- Newsletter sign-ups are double opt-in: public inserts must be `is_confirmed = false`; confirmation happens through `newsletter-manage` with the emailed token.
- Queue/cron helper functions in the database are not executable by `anon` or `authenticated`.
- `android/` holds a mirror of `src/` and `supabase/functions/`; apply every change to both copies.
- Keep `android/index.html` synchronized with the root entry; both prebuild hooks validate entry completeness to catch truncated exports before Vite.
- Public checkout must never attach existing Stripe customers from submitted emails; isolate session retry keys by email and security version so guest requests cannot reuse legacy customer-bound sessions.
- Capture auth return URLs before SDK initialization; verification supports signup/email token hashes and SDK sessions, validates with getUser, and preserves fresh sessions before navigating. Why: one-use links and remember-me cleanup otherwise race and sign users out.
- Auth return pages must not run geographic locale redirects; construct signup/resend return URLs with the current locale. Why: redirects can replay consumed tokens and interrupt verification.
- Do not send `require-trusted-types-for` in any header config (`_headers`, `netlify.toml`, meta CSP); the default Trusted Types policy at the top of `index.html` must stay first. Why: React and third-party libraries assign HTML strings, and enforcement crashed every page in Firefox 148+.

- Price-audit alerts accept only configured price ids, re-check Stripe server-side and use the fixed operator recipient; browser amounts, labels and recipients are forbidden. Why: admins could forge outbound alerts.
- Purchase notification requests authorize the verified buyer or a service credential before Stripe reads or deduplication writes; anonymous guest receipts stay webhook-driven. Why: knowing a checkout id must not let outsiders send emails.

## SEO export
- The postbuild prerender exports the actual visible public React pages from sitemap.xml in every supported language, never hidden keyword-only substitutes; this keeps crawler content equal to visitor content.
- Prerender anonymous pages with all external requests blocked, fail on missing metadata or headings, and cap total pages and output size; builds must neither send emails nor exceed hosting limits.
- Use locale-prefixed URLs for canonicals, internal navigation and hreflang, with English as x-default; keep old public URLs usable without touching auth return credentials.
- Keep privacy and cookie information localized and based on the actual active services; cookie choices use the shared consent writer so page choices reach analytics.
- Never choose a language from the visitor's IP or location. The bare address `/` is a real language-choice page (`LanguageChooser`) that never forwards by itself; unprefixed deep links forward to English. Why: data protection, Google crawls from US IPs, and the owner wants no automatic redirect on `/`.
- A public URL has one real page. Unprefixed and merged addresses are forwarding stubs from `redirectMap` in `scripts/prerender-validation.ts` (plus `.htaccess` 301s), never copies; the hosting cannot send 301s, so stubs forward by script without meta refresh. The export fails (`linkProblems`) when a page links to a stub or to `/`, or when an hreflang address is not an exported page.
- Titles and descriptions pass through `fitTitle`/`fitDescription`; the export fails on titles over 60, descriptions over 155 characters, or images without alt text.
- The thank-you-page order email (`send-order-confirmation`) takes only the checkout id; items, amounts and recipient come from the paid Stripe order after an ownership check, and the page's summary shows what that call returns. Why: browser-cart values let a buyer forge order emails.

- Every exported page has one `<main>`, breadcrumb data (subpages), its language's 1200x630 preview image from `src/assets/og` as an absolute URL, and exactly one business entity: the `LocalBusiness` in `index.html` (`#business`); `SEO.tsx` turns every other Valorform mention into a reference to it. Review markup only for the approved stories printed on the Reviews page, never star ratings. Why: fake ratings hurt search trust.
- URL style: pages have no trailing slash, language homepages are `/xx/`; the export normalizes home links and fails on other styles.
- `sitemap.xml` lists only canonical language URLs with `<lastmod>` (last saved content change), never `<priority>`/`<changefreq>`.
- Appointment facts (duration, price) for key services live in `src/data/serviceFacts.ts`; unknown values render a marked placeholder such as `[DURATION]`, which the export reports. Prices in titles must equal the page price (tested). Why: the owner forbids invented facts.
- Accordion answers stay mounted so FAQ text is in the page source.
- Code the export runs inside the page (`page.evaluate`) must not declare named functions or `const fn = () =>` in TypeScript; pass plain-JS source as a string, and verify export changes with `bunx tsx`, not `bun`. Why: tsx injects a `__name` helper that does not exist in the browser and the build failed.
- Calculator tables come from `toolTableRows`, never hand-typed.
- Stubs carry their target's meta (`pageMeta`).
- No automatic pop-ups; cookie Reject/Accept share one style; no `content-visibility: auto` on sections.
- Photos: WebP with real `width`/`height`; only `og/*.jpg` JPEG.

## Performance
- Maintenance UI is lazy-loaded and excluded from the sitemap. Public site_maintenance status gates ordinary pages; only server-verified admins may update it. Auth/admin/payment-return paths remain accessible. No percentages or automatic reopening from estimates; this display gate is not API authorization.
- Translations load one language at a time through the i18n backend in `src/i18n/config.ts`; render waits on `i18nReady`, and there is no fallback language (parity is enforced by `i18n-parity.test.ts`). Why: bundling all four languages doubled the entry script.
- Images, fonts and the hero poster are imported from `src/assets` (hashed, long-cacheable), never referenced from `public/`; icons are WebP at no more than 2.5× display size. Why: unhashed files get no long cache lifetime.
- Fonts are self-hosted in `src/assets/fonts` with `font-display: swap`; never load Google Fonts.
- Files every visitor downloads never import `@/integrations/supabase/client`; they call `loadBackend()` from `src/lib/backend.ts`, and the account state connects only on a session hint (`hasSessionHint`), on sign-in pages (`useConnectAccount`) and behind `ProtectedRoute`/`AdminRoute` (enforced by `backendLoading.test.ts`). Why: the account library was the largest part of the first download.

## Checkout
- Price ids live only in `src/lib/stripePrices.ts` (mirrored in `_shared/price-allowlist.ts` and `_shared/intended-prices.ts`); pages never hard-code one, and a shown amount must equal the intended amount (tested). Why: stale ids broke two services and football charged less than shown.
- Checkout sends the visitor to the payment page in the same tab; never `window.open` after an await. Why: phones and Safari block it.
- Checkout texts are translation keys in all four languages.
- Currencies: generated `src/data/currencies.ts` + flag sprite (`scripts/generate-currency-flags.py`), read via `src/lib/currencies.ts`; short lists in `LOCALE_CURRENCY_CODES`, the rest behind "Other currency". Why: one source.
- Site search reads `/search-index/<lang>.json`, written by the page export from visible page text (`public/search-index/` is the dev copy, `SEARCH_INDEX_SYNC=1`); never hand-edit it. Why: search must match the pages.
- A purchase is recorded only when `checkPaidSession` (`_shared/paid-session.ts`) passes: session complete, payment received, live mode on a live key; delayed methods are recorded on `async_payment_succeeded`. Card checkouts request bank confirmation (3D Secure). Why: a completed checkout is not always a paid one.

## Booking
- Bookings are written only by `create-booking` (holds the time as `awaiting_payment`, opens Stripe); the webhook's `confirmPaidBooking` confirms after `checkPaidSession`. Why: reserved only once paid.
- Offers/price ids: `src/lib/booking.ts` = `_shared/booking-offers.ts`; slot rules: `slotsForDay` = trigger `validate_booking_slot` (`booking.test.ts`).
- Booking sender address only in `_shared/booking-email-config.ts`.

## Third-party calls and loading
- Browsers never call an exchange-rate provider: rates come from the `exchange-rates` backend function (stored once a day in `exchange_rate_cache`) and are requested only when a price is shown in a non-euro currency (`requestRates` in `useCurrencyFormat`). Why: no outside call on page load.
- Maps use `StaticMap` (stored image; the OpenStreetMap frame loads only after a click). Never embed a map frame directly.
- The hero video is the short silent loop in `src/assets/video` (WebM + MP4 pointers), added by `LazyHeroVideo` only after page load on screens of 1024px and wider, never with reduced motion or Save-Data, always with its pause button and `preload="none"`.
- Search, the contact form, the questionnaire and the message pop-ups are lazy; the export waits for network idle so lazy sections are in the exported HTML. Per-page hints (language file, hero image on homepages only, Latin Extended font on `/pl`) come from `tuneHead`.
- Never `transition-all`. Why: layout cost.
- Every page's `<main>` has `id="main-content"` (skip-link target); icon-only controls take their accessible name from the `a11y.*` translation keys.

## Prices and answer pages
- Euro amounts come only from `src/data/prices.ts` (`prices.test.ts`).
- Answer pages: blog posts with `category: answers`, `reviewed: "yes"`, PubMed sources that were looked up, a `/contact` link, four languages (`answerPages.test.ts`).
- Key pages: exact-phrase links via `KeyServiceLinks`, H1s from `keyPhrases.h1.*`; category pages use `ServiceVisitInfo shared={false}`.
