
CREATE TABLE public.purchase_audit_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  purchase_id uuid NULL,
  stripe_session_id text NULL,
  stripe_event_id text NULL,
  stage text NOT NULL,
  status text NOT NULL,
  message text NULL,
  context jsonb NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_pal_purchase ON public.purchase_audit_log(purchase_id, created_at DESC);
CREATE INDEX idx_pal_session ON public.purchase_audit_log(stripe_session_id, created_at DESC);
CREATE INDEX idx_pal_event ON public.purchase_audit_log(stripe_event_id, created_at DESC);
CREATE INDEX idx_pal_created ON public.purchase_audit_log(created_at DESC);

GRANT SELECT ON public.purchase_audit_log TO authenticated;
GRANT ALL ON public.purchase_audit_log TO service_role;
ALTER TABLE public.purchase_audit_log ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read audit" ON public.purchase_audit_log
  FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role));
