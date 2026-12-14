# Roadmap
- [x] Real contact details (phone, inquiry@valorform.com, Haar-Ottendichl address) site-wide
- [ ] Booking page: service → date + time slot → pay in chosen currency → confirmation email — BLOCKED: workspace out of Cloud credits (backend paused)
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
- [ ] Not done: sign-in library still blocks instant back/forward (needs a larger change to how sign-in loads)
