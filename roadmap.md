# Roadmap
- [x] Prepare localized maintenance video screen with honest unknown-progress states at /en/maintenance (also DE/PL/NL)
- [x] Owner-controlled maintenance: real temporary-admin access verified; switching and reopening estimates tested with isolated browser responses; EN/DE/PL/NL visitor screens and anonymous denial passed without changing the live site's status
- [x] Current account permissions unchanged, as requested; maintenance controls remain available only to existing administrators
- [x] Real contact details (phone, inquiry@valorform.com, Haar-Ottendichl address) site-wide
- [x] Booking page /book: guests and signed-in clients choose service → date + time slot → pay online (time reserved only once payment arrived); owner notified
- [x] Booking confirmation email to the client: sent from booking@valorform.com through the reconnected Resend connection (accepted in a live check)
- [ ] One real paid test booking on the published site (needs a real payment by Phil)
- [ ] Performance Assessment flow: questionnaire → session → admin uploads PDF report → client emailed
- [ ] Real service prices (waiting on Phil's price list)
- [ ] Deploy new build to valorform.com (Phil uploads to Plesk host, incl. .htaccess)
- [ ] Live check in EN/PL/DE/NL × each currency

## Uploaded SEO audit
- [x] Export visible page HTML for all 228 localized sitemap routes; validate metadata and output limits
- [x] Correct localized homepage, local landing, programme, guide and legal copy; remove hidden keywords and duplicate business markup
- [x] Add four-language privacy information and working cookie choices
- [x] Check 32 live-preview pages, DE/PL/NL mobile layouts, 228 raw sources and 12 no-JavaScript pages
- [x] Display confirmed hours (Mon–Fri 07:00–21:00, Sat 08:00–16:00) with appointment-only note
- [ ] Publish/upload the corrected export to valorform.com, then check live raw HTML and Plesk permanent redirects
- [ ] Owner/legal review of the drafted privacy information and provider retention/transfer details

## Second audit pass (Dec 14)
- [x] /de/ and /pl/ canonical point to themselves (verified on live site)
- [x] Merge /normal-people and /elite-athletes into /categories/* with forwarding
- [x] Expand service, local and category pages (who, process, coach, location, booking)
- [x] Alt text on all homepage images
- [x] Remove IP-based language choice; unprefixed URLs forward
- [x] Titles ≤ 60, descriptions ≤ 160 on every page

## Selected email security fixes
- [x] Restrict price alert recipients and derive mismatch content on the server
- [x] Authorize purchase receipt requests before any side effects
- [x] Test, deploy, and mark only the two selected findings fixed

## Dec 14 evening: coach experience, order email, page speed
- [x] Add 3 years of coaching experience to the coach text (4 languages)
- [x] Thank-you-page email and summary use the paid order, not the browser cart
- [x] Icons to small WebP, lighter logo, self-hosted Roboto, one language per visit, hashed hero images, <main> on view-plans
- [x] Sign-in library no longer loads for visitors; instant back/forward passes in Lighthouse (Dec 15)

## Dec 15: five-section instruction file
- [x] Speed: main landmark on every page; images, logo, fonts, route splitting, consent-gated analytics and no IP lookup were already in place
- [x] URLs: duplicate category pages already merged; one link style; unprefixed addresses forward (hosting cannot send 301)
- [x] Content: duration/price/included block and cost, insurance and worth-it questions on lactate, VO2max, diagnostic, football and personal-trainer pages; contact page; three football pages for adult amateurs
- [x] Calculators: German search titles, example tables, link to the matching service
- [x] Technical: one LocalBusiness entity, breadcrumbs, preview image per language, sitemap with lastmod
- [ ] Waiting on Phil: appointment length for lactate test, performance diagnostic and personal training ([DURATION] shows on 16 pages)
- [ ] Waiting on Phil: confirm "from 75 € per session" for personal training and the health-insurance answer
- [x] Sign-in code loads only when needed (Dec 15)

## Dec 15 (later): flags, checkout, sign-in code, speed test
- [x] English and German flag icons from the uploaded 3D flags file
- [x] Checkout: payment opens in the same tab, location preselected, all texts in four languages
- [x] Fat Analysis and Full Body Weight pointed at an outdated price and could not be paid; fixed
- [x] Football sessions charge 65/95/120/85 EUR (Phil's choice: site prices are right)
- [x] Sign-in code loads only when needed (stored sign-in, account pages, sign-up/chat/sign-out actions)
- [ ] After the next publish: remove the four earlier football session prices (40/60/70/75 EUR) from the accepted list
- [x] Lighthouse (phone settings, local copy of the build): German homepage 91 performance, VO2max page 89; accessibility, best practices and SEO 100
- [x] Search covers the full text of every public page in all four languages
- [x] Currency menu: short list per language, "Other currency" with 152 world currencies, flags instead of bracketed symbols

## Dec 15 (afternoon): seven-section instruction file
- [x] Hero video: 1.4 MB WebM + 1.7 MB MP4 (720p, 8 s, silent), only from 1024px after page load, pause button, poster only with reduced motion or Save-Data
- [x] Outside calls: rates via own backend function with daily store, still map with click-to-load, bare address is a language-choice page, analytics only after consent
- [x] Speed: per-page preload hints, lighter first download (search, contact form, questionnaire, pop-ups load later), 128px icons, no transition-all
- [x] Links: "Who we are" and "View plans" are real language links, plans link and legal row in the footer, no meta refresh, export fails on links to forwarding addresses
- [x] Content: contact page expanded, long headings/descriptions shortened, short legal titles lengthened, German sentence case, homepage testimonials and "hundreds of clients" removed, adult wording on football pages, all five case studies readable on Reviews
- [x] Accessibility: skip link, named icon buttons, hidden decorative emojis; axe scan clean on key pages
- [ ] Security headers: not possible on the current hosting (no custom response headers); skipped
- [ ] Waiting on Phil: parking and public-transport facts for the contact page ([PARKING], [PUBLIC_TRANSPORT])
- [ ] Waiting on Phil: connect www.valorform.com (DNS still missing) so it forwards to https://valorform.com
- [ ] After the next publish: delete the old 20 MB hero video file (the live site still uses it until then)
- [ ] Not reached: 150 KB JavaScript on the homepage (see closing report for the measured size)


## Dec 15 (afternoon): five-section follow-up
- [x] First visit: welcome pop-up removed, small cookie banner with equal Reject/Accept, gap below contact form fixed, message optional + privacy consent line, plain "VO2"
- [x] Old addresses carry the target page's title and description; /review is noindex and not in the sitemap; ads.txt; localized 404 page
- [x] Service and category photos as WebP with real dimensions; console clean on evaluation and fat-analysis pages
- [ ] Waiting on Phil (DNS at Strato): www.valorform.com records; valorform.de and www.valorform.de forwarding to valorform.com
- [ ] First script is 176 KB compressed (goal 150 KB not reached: needs the menu components split out)
- [ ] Security headers: not possible on this hosting

## Dec 15 afternoon: visibility in AI answers and Google
- [x] 1 Price table, plain-language terms box, one price list, Offer data on view-plans (coaching on request, no minimum term — owner confirmed)
- [x] 2 Nine answer pages (600+ words, PubMed sources, reviewed by coach, booking box) in DE/EN/NL/PL under /blog
- [x] 3 About page, Google reviews link, review data for the five visible case studies (no ratings)
- [x] 4 Target phrases in title/description/H1 of the six key pages; exact-phrase links; shared text removed from category pages
- [x] 5 Breadcrumb data on every subpage, one business entity (verified in export)
- [ ] Optional guides (sports psychology routine, football decision drills): need the coach's input
- Open facts: [DURATION] (lactate test, performance diagnostics, RMR), [RMR_PRICE], [MEMBERSHIPS], [PARKING], [PUBLIC_TRANSPORT]

## Football checkout repair
- [x] Map category-page single sessions and recover older carts on checkout and retry; verify all four session types in the browser.

## Selected security findings (Dec 16)
- [x] Verify and deploy booking release authorization, private account counting, and newsletter withdrawal protection (64 tests; browser checks; deployed cancellation rejects missing/forged proof).
- [x] Manage only the five selected findings: three fixed, two not applicable; public availability and validated cart quantities preserved.

## Checkout and cart (Dec 16)
- [x] Payment page opens from the preview (link in a new tab) and the form is kept; quantity buttons in cart and checkout; "View cart" on added-to-cart messages (7 browser checks, simulated payment response).
- [x] Fix booking render crash; four-language browser checks and 43 targeted tests pass; full development export passes (280 pages + 79 forwarding stubs).

## Selected security fixes (Dec 16, second pass)
- [x] Scope expired-hold cancellation to the exact requested slot; skip completed or paid checkouts; deploy both function copies.
- [x] Remove direct customer booking inserts so every appointment is created by the paid booking flow.
- [x] Withdraw newsletter management-link reads immediately after opt-out; all 534 project tests pass.
- [x] Review follow-up: exclude verified expired unpaid account holds without cancelling other slots; show a private inactive state for withdrawn newsletter links (41 regression tests and three browser checks).
