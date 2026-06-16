# Purchase Confirmation Reliability + Invoicing

Builds on the existing Stripe webhook → `send-transactional-email` pipeline, `email_send_log`, `purchases`, and `expiration_reminders` tables already in place.

## 1. PDF invoice generation

New edge function **`generate-invoice-pdf`** (Deno + `npm:pdf-lib`):
- Input: `purchase_id` (or session id) + auth check (owner OR admin).
- Renders branded A4 invoice: Valorform header, invoice number (`INV-<yyyymm>-<short-id>`), date, customer name/email, billing address (from Stripe session), itemized lines, subtotal, total, currency, billing mode, renewal date if subscription, payment method footer.
- Returns `{ pdfBase64, fileName }` so callers can attach to email or download.

New storage bucket **`invoices`** (private). After generation the PDF is also uploaded to `invoices/<purchase_id>.pdf` and the signed URL is cached on `purchases.invoice_pdf_path`.

## 2. Auto-attach + on-demand

- **Auto-attach (server):** Extend `send-transactional-email` to accept an optional `attachments: [{filename, contentBase64}]` field and forward to Resend's `attachments` API. In `stripe-webhook` after `sendBrandedReceipt`, generate the PDF once and attach it to BOTH the client and admin receipt invokes.
- **On-demand button:**
  - `PaymentSuccess.tsx`: "Resend confirmation email" + "Download invoice PDF".
  - `MemberDashboard.tsx` Orders/Purchases list: one "Resend receipt" + "Download invoice" per row.
  - Both call a new edge function **`resend-purchase-confirmation`** which re-invokes the receipt emails (with PDF attached) for a purchase the caller owns (or any, for admins). Rate-limited per purchase/hour.

## 3. Renewal vs first purchase templates

Two new templates in `_shared/transactional-email-templates/`:
- `subscription-renewal-client.tsx` — subject "Your Valorform subscription renewed — {total}". Different copy: thanks for staying, next renewal date, cancel link.
- `subscription-renewal-admin.tsx` — subject "Renewal: {customer} — {total}".

Registered in `registry.ts`. Used from `handleInvoiceSucceeded` when the invoice is a renewal (`billing_reason === 'subscription_cycle'`). First purchase keeps using `purchase-receipt-*`.

## 4. Expiry reminder (T-7 days, both parties)

`expiration_reminders` already populated by the webhook. New scheduled edge function **`send-expiration-reminders`** (pg_cron every 30 min):
- Selects rows where `send_at <= now()` and `sent_at IS NULL`.
- For each: sends new template `expiry-reminder-client` to customer AND `expiry-reminder-admin` to startupidea2026@gmail.com (includes customer email + plan + expiry date so you can follow up).
- Marks `sent_at`.

## 5. Email-health dashboard + failure alert

New admin page **`/admin/email-health`** (protected by `has_role admin`):
- Time range filter (24h / 7d / 30d / custom), template filter, status filter (sent / failed / dlq / suppressed / bounced / complained).
- Stat cards: total, sent, failed, suppressed (deduped by `message_id`, latest status per email).
- Paginated table: template, recipient, status badge, timestamp, error message, retry-resend button for failed admin receipts.

**Automatic alert:** New edge function **`alert-email-failures`** (pg_cron every 5 min):
- Queries `email_send_log` for rows in the last 10 min where status ∈ (`dlq`,`bounced`,`complained`) AND `template_name` in receipt templates AND not yet alerted (tracked by new `email_failure_alerts` table on `message_id`).
- Sends plain alert to startupidea2026@gmail.com via new template `email-delivery-alert` with recipient, template, error, link to /admin/email-health.

## 6. Database changes (one migration)

```sql
ALTER TABLE public.purchases
  ADD COLUMN invoice_number text,
  ADD COLUMN invoice_pdf_path text,
  ADD COLUMN last_receipt_resent_at timestamptz;

CREATE TABLE public.email_failure_alerts (
  id uuid primary key default gen_random_uuid(),
  message_id text unique not null,
  alerted_at timestamptz not null default now()
);
-- + GRANTs to service_role, RLS admin-read

-- Private storage bucket 'invoices' (insert via storage policies)
```

Plus pg_cron jobs for `send-expiration-reminders` (every 30 min) and `alert-email-failures` (every 5 min), and the migration to backfill `invoice_number` for existing rows.

## Files touched (technical)

New:
- `supabase/functions/generate-invoice-pdf/index.ts`
- `supabase/functions/resend-purchase-confirmation/index.ts`
- `supabase/functions/send-expiration-reminders/index.ts`
- `supabase/functions/alert-email-failures/index.ts`
- `supabase/functions/_shared/transactional-email-templates/subscription-renewal-{client,admin}.tsx`
- `supabase/functions/_shared/transactional-email-templates/expiry-reminder-{client,admin}.tsx`
- `supabase/functions/_shared/transactional-email-templates/email-delivery-alert.tsx`
- `src/pages/AdminEmailHealth.tsx` + route in `App.tsx`
- `src/components/ResendReceiptButton.tsx`

Edited:
- `supabase/functions/send-transactional-email/index.ts` (attachments passthrough)
- `supabase/functions/stripe-webhook/index.ts` (PDF attach on first purchase + renewal-template branching in `handleInvoiceSucceeded`)
- `supabase/functions/_shared/transactional-email-templates/registry.ts`
- `src/pages/PaymentSuccess.tsx`, `src/pages/MemberDashboard.tsx`
- `src/pages/AdminDashboard.tsx` (link to email health)

## Out of scope (ask if you want them)

- Stripe-hosted invoice (we render our own branded PDF instead).
- SMS alerts.
- Per-language renewal copy beyond the 4 already supported via `email-i18n.ts`.

Reply "go" and I'll build it.
