
-- PURCHASES (entitlement ledger)
CREATE TABLE public.purchases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_email TEXT NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  stripe_session_id TEXT UNIQUE,
  stripe_subscription_id TEXT,
  stripe_customer_id TEXT,
  stripe_invoice_id TEXT,
  price_id TEXT NOT NULL,
  amount_cents INTEGER NOT NULL,
  currency TEXT NOT NULL DEFAULT 'eur',
  plan_name TEXT,
  category TEXT,
  pack_type TEXT,
  duration TEXT,
  billing_mode TEXT NOT NULL CHECK (billing_mode IN ('payment','subscription')),
  months_count INTEGER,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','past_due','canceled','refunded','expired')),
  period_start TIMESTAMPTZ,
  period_end TIMESTAMPTZ,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.purchases TO authenticated;
GRANT ALL ON public.purchases TO service_role;
ALTER TABLE public.purchases ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users view own purchases" ON public.purchases FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR LOWER(user_email) = LOWER((SELECT email FROM auth.users WHERE id = auth.uid())));
CREATE POLICY "Admins view all purchases" ON public.purchases FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Service role manages purchases" ON public.purchases FOR ALL TO service_role
  USING (true) WITH CHECK (true);

CREATE INDEX purchases_email_idx ON public.purchases (LOWER(user_email));
CREATE INDEX purchases_status_idx ON public.purchases (status);
CREATE INDEX purchases_period_end_idx ON public.purchases (period_end);
CREATE INDEX purchases_subscription_idx ON public.purchases (stripe_subscription_id);

CREATE TRIGGER purchases_updated_at BEFORE UPDATE ON public.purchases
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- PAYMENT FAILURES
CREATE TABLE public.payment_failures (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  stripe_event_id TEXT,
  stripe_invoice_id TEXT,
  stripe_subscription_id TEXT,
  stripe_customer_id TEXT,
  user_email TEXT,
  amount_cents INTEGER,
  currency TEXT,
  decline_code TEXT,
  failure_code TEXT,
  failure_message TEXT,
  next_payment_attempt TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.payment_failures TO authenticated;
GRANT ALL ON public.payment_failures TO service_role;
ALTER TABLE public.payment_failures ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins view payment failures" ON public.payment_failures FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Service role manages payment failures" ON public.payment_failures FOR ALL TO service_role
  USING (true) WITH CHECK (true);
CREATE INDEX payment_failures_email_idx ON public.payment_failures (LOWER(user_email));
CREATE INDEX payment_failures_created_idx ON public.payment_failures (created_at DESC);

-- WEBHOOK IDEMPOTENCY
CREATE TABLE public.processed_webhooks (
  event_id TEXT PRIMARY KEY,
  event_type TEXT NOT NULL,
  processed_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT ALL ON public.processed_webhooks TO service_role;
ALTER TABLE public.processed_webhooks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Service role manages webhooks" ON public.processed_webhooks FOR ALL TO service_role
  USING (true) WITH CHECK (true);

-- EXPIRATION REMINDERS
CREATE TABLE public.expiration_reminders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  purchase_id UUID NOT NULL REFERENCES public.purchases(id) ON DELETE CASCADE,
  user_email TEXT NOT NULL,
  send_at TIMESTAMPTZ NOT NULL,
  sent_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT ALL ON public.expiration_reminders TO service_role;
ALTER TABLE public.expiration_reminders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins view reminders" ON public.expiration_reminders FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Service role manages reminders" ON public.expiration_reminders FOR ALL TO service_role
  USING (true) WITH CHECK (true);
CREATE INDEX expiration_reminders_send_at_idx ON public.expiration_reminders (send_at) WHERE sent_at IS NULL;
