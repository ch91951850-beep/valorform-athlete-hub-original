
CREATE TABLE IF NOT EXISTS public.price_audit_alerts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  detected_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  price_id TEXT NOT NULL,
  label TEXT NOT NULL,
  intended_cents INTEGER NOT NULL,
  live_cents INTEGER,
  live_currency TEXT,
  error_message TEXT,
  acknowledged BOOLEAN NOT NULL DEFAULT false,
  acknowledged_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE ON public.price_audit_alerts TO authenticated;
GRANT ALL ON public.price_audit_alerts TO service_role;

ALTER TABLE public.price_audit_alerts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can read price audit alerts"
  ON public.price_audit_alerts FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can acknowledge price audit alerts"
  ON public.price_audit_alerts FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE INDEX IF NOT EXISTS price_audit_alerts_detected_at_idx
  ON public.price_audit_alerts (detected_at DESC);
