ALTER TABLE public.purchase_audit_log
  ADD COLUMN IF NOT EXISTS self_test_run_id text,
  ADD COLUMN IF NOT EXISTS idempotency_key text;

CREATE INDEX IF NOT EXISTS idx_purchase_audit_log_self_test_run_id
  ON public.purchase_audit_log (self_test_run_id);
CREATE INDEX IF NOT EXISTS idx_purchase_audit_log_stage_status_created
  ON public.purchase_audit_log (stage, status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_email_send_log_template_recipient_created
  ON public.email_send_log (template_name, recipient_email, created_at DESC);

GRANT SELECT ON public.purchase_audit_log TO authenticated;
GRANT ALL ON public.purchase_audit_log TO service_role;
GRANT SELECT ON public.email_send_log TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.email_send_log TO service_role;
GRANT SELECT ON public.purchases TO authenticated;
GRANT ALL ON public.purchases TO service_role;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'email_send_log'
      AND policyname = 'Admins can read email send log'
  ) THEN
    CREATE POLICY "Admins can read email send log"
      ON public.email_send_log
      FOR SELECT
      TO authenticated
      USING (public.has_role(auth.uid(), 'admin'));
  END IF;
END $$;