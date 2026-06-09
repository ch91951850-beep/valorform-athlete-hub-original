# Stripe Hardening & Subscription Conversion Plan

This is a large change. I'm splitting it into 7 phases. Phase 1 is a **billing model change** that rewires almost everything downstream, so please confirm before I start.

---

## Phase 1 — Convert multi-month plans to recurring monthly (BREAKING)

Today every plan in `src/lib/stripePrices.ts` is a **one-time EUR price**. You want:
- 1 Month → single charge (one-time, unchanged)
- 3 / 6 / 12 Months → **recurring monthly** subscription, auto-cancel after N cycles

To do this I will:
1. In Stripe, create new **recurring monthly** prices for every 3/6/12-month plan across Fitness (12 new), Elite (12), Football packs (12), Premium Elite (12). Per-month amount = total ÷ months, rounded to nearest €1.
2. Keep the existing one-time prices ONLY for the "1 Month" plans and individual services (Fat Analysis €49, Body Composition €35, single football sessions).
3. Rewrite `stripePrices.ts` with two maps: `ONE_TIME_PRICES` and `SUBSCRIPTION_PRICES` (+ `monthsCount` so checkout knows when to cancel).
4. Update `create-payment` edge function to split the cart: one-time items use `mode: "payment"`, subscription items create a separate `mode: "subscription"` session with `subscription_data.cancel_at_period_end` scheduling via `cancel_at = now + N months`. If a cart mixes both, we create two sessions and open them sequentially (or block-mix with a clear UI message — your call).

**Decision needed**: When a cart mixes a one-time service (e.g. Fat Analysis) with a 3-month subscription, do you want (a) two sequential checkouts, (b) force user to pay separately, or (c) only allow one-time OR subscription per checkout?

---

## Phase 2 — Stripe webhooks & entitlements

New edge function `stripe-webhook` (public, signature-verified, `verify_jwt = false`):
- `checkout.session.completed` → upsert into new `purchases` table (user_email, price_id, currency, amount, status='active', period_end, plan metadata).
- `invoice.payment_succeeded` → extend `period_end`, status='active'.
- `invoice.payment_failed` → status='past_due', store `last_error`, enqueue retry email.
- `customer.subscription.deleted` → status='canceled'.
- `charge.refunded` → status='refunded'.

New tables (with GRANTs + RLS):
- `purchases` — entitlement ledger
- `payment_failures` — audit trail for admin view

Requires `STRIPE_WEBHOOK_SECRET` (I'll request via add_secret once you approve).

---

## Phase 3 — Failure handling UX

- New `/payment-failed` route with clear messages mapped from Stripe decline codes (`card_declined`, `insufficient_funds`, `expired_card`, `authentication_required`, etc.)
- "Retry payment" button → creates a fresh checkout session with the same line items (resumable from cart, which we preserve in `localStorage`).
- Toast + banner in cart when webhook is delayed (>5s polling on `/payment-success`).
- i18n strings in EN/DE/PL/NL.

---

## Phase 4 — Success & receipt pages

- Rebuild `/payment-success` to poll `purchases` by `session_id` until webhook lands (max 15s, then show "email is on the way").
- New `/receipt/:sessionId` page: itemized purchase, total in user currency, payment method last 4, next billing date (for subs), download PDF button (reuses existing `send-order-confirmation` PDF generator).
- On webhook `checkout.session.completed`, schedule the **7-day-before-expiration reminder** by inserting into `email_send_state` with `send_at = period_end - 7 days`, processed by existing `process-email-queue` cron.

---

## Phase 5 — Admin monitoring view

New tab in `/admin` (gated by `has_role(admin)`):
- Active subscriptions table (filter by currency, plan, category)
- Upcoming expirations (next 30 days)
- Failed payments (last 30 days) with retry link to Stripe dashboard
- Stat cards: MRR, active subs, failed-payment count, churn rate
- All driven by `purchases` + `payment_failures` tables.

---

## Phase 6 — Automated smoke tests

New `src/test/stripe-prices.smoke.test.ts`:
- Iterate every entry in `STRIPE_PRICES`, `PREMIUM_ELITE_PRICES`, `SERVICE_PRICES`, `FOOTBALL_SESSION_PRICES`.
- For each: assert `getStripePriceId(category, pack, duration)` returns a non-empty `price_*` ID.
- Assert mapping is unique (no two plans share a price ID).
- Assert displayed amount on the UI (`PricingCalculator` source of truth) matches the Stripe price amount fetched live via a mock fixture committed to repo (snapshotted from Stripe API).
- Currency conversion test: for each base GBP amount, assert `useCurrencyFormat` produces non-NaN values in GBP/EUR/USD/PLN.
- Add to `vitest` CI.

Test runs offline against a committed fixture; an opt-in `STRIPE_LIVE_CHECK=1` env triggers live verification.

---

## Phase 7 — Universal "any product can check out" audit

Sweep every page that renders a "Add to Cart"/"Buy" button:
- All 10 service pages
- All 4 category pages (Fitness, Elite, Football, Premium)
- Individual service standalone buttons
- Football session packs

For each, confirm the cart item carries a valid `priceId` OR enough metadata (`category`, `packType`, `duration`) for `getStripePriceId` to resolve. Anything that can't resolve gets blocked at the source with a clear "Coming soon" state instead of a broken checkout.

---

## Technical notes

- **Stripe API version**: `2025-08-27.basil` (already in use).
- **Recurring cancel after N cycles**: use `subscription_data.cancel_at` (Unix timestamp) on checkout session creation — cleaner than schedules for fixed-term subs.
- **Currency**: all Stripe prices stay EUR-denominated. Display conversion via `useCurrencyFormat` is unchanged; Stripe handles FX at checkout for card networks.
- **Idempotency**: webhook handler uses `event.id` as dedup key in a `processed_webhooks` table.
- **Backwards compatibility**: Existing one-time price IDs remain valid; only multi-month plans get new recurring IDs swapped in.

---

## Estimated effort & order

I'll execute in this order, pausing after each for you to verify:
1. Phase 1 (Stripe products + price map rewrite) — ~30 min of tool calls
2. Phase 2 (webhook + tables) — needs you to add `STRIPE_WEBHOOK_SECRET` after deploy
3. Phases 3+4 (UX)
4. Phase 5 (admin)
5. Phase 6 (tests)
6. Phase 7 (audit + fixes)

---

## Please confirm

1. **Mixed cart behavior** (one-time + subscription): a, b, or c above?
2. **Per-month rounding**: round to nearest €1, or keep exact (€105.83/mo for €317 ÷ 3)?
3. **Webhook secret**: OK for me to request `STRIPE_WEBHOOK_SECRET` via the secrets dialog after Phase 2 code is in place?
4. **Existing customers** who already paid one-time for 3/6/12-month plans — leave them alone (they keep their existing access), correct?

Once you answer, I'll start Phase 1.
