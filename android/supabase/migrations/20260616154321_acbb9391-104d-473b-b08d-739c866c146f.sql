
-- 1. Purchases: track invoice metadata + resend rate limit
ALTER TABLE public.purchases
  ADD COLUMN IF NOT EXISTS invoice_number text,
  ADD COLUMN IF NOT EXISTS invoice_pdf_path text,
  ADD COLUMN IF NOT EXISTS last_receipt_resent_at timestamptz;

CREATE UNIQUE INDEX IF NOT EXISTS purchases_invoice_number_uniq
  ON public.purchases (invoice_number)
  WHERE invoice_number IS NOT NULL;

-- 2. email_failure_alerts table — one row per alerted message_id
CREATE TABLE IF NOT EXISTS public.email_failure_alerts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  message_id text NOT NULL UNIQUE,
  template_name text,
  recipient_email text,
  status text,
  error_message text,
  alerted_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.email_failure_alerts TO authenticated;
GRANT ALL ON public.email_failure_alerts TO service_role;

ALTER TABLE public.email_failure_alerts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins can read email failure alerts" ON public.email_failure_alerts;
CREATE POLICY "Admins can read email failure alerts"
  ON public.email_failure_alerts
  FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- 3. Storage policies on invoices bucket (private)
DROP POLICY IF EXISTS "Admins read invoices" ON storage.objects;
CREATE POLICY "Admins read invoices"
  ON storage.objects
  FOR SELECT
  TO authenticated
  USING (bucket_id = 'invoices' AND public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS "Service role manages invoices" ON storage.objects;
CREATE POLICY "Service role manages invoices"
  ON storage.objects
  FOR ALL
  TO service_role
  USING (bucket_id = 'invoices')
  WITH CHECK (bucket_id = 'invoices');
