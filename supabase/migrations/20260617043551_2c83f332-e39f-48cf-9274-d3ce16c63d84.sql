ALTER TABLE public.purchases
  ADD COLUMN IF NOT EXISTS receipt_email_sent_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS receipt_pdf_attempts INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS receipt_pdf_last_error TEXT;

CREATE INDEX IF NOT EXISTS idx_purchases_receipt_sent_at
  ON public.purchases(receipt_email_sent_at);

CREATE TABLE IF NOT EXISTS public.webhook_failures (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source TEXT NOT NULL,
  event_id TEXT,
  event_type TEXT,
  stage TEXT NOT NULL,
  error_message TEXT NOT NULL,
  context JSONB,
  alert_sent BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_webhook_failures_created_at
  ON public.webhook_failures(created_at DESC);

GRANT SELECT ON public.webhook_failures TO authenticated;
GRANT ALL ON public.webhook_failures TO service_role;

ALTER TABLE public.webhook_failures ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins can view webhook failures" ON public.webhook_failures;
CREATE POLICY "Admins can view webhook failures"
  ON public.webhook_failures FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));