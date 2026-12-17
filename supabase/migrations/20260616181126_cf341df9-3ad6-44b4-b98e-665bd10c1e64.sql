
-- Supabase owns realtime.messages and project migrations cannot manage its
-- policies. RLS is already enabled there; no client policies are added here.

-- Plan-switch smoke-test audit log
CREATE TABLE IF NOT EXISTS public.plan_switch_smoke_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  stripe_subscription_id text,
  from_price_id text,
  to_price_id text,
  from_months integer,
  to_months integer,
  history_preserved boolean,
  applies_at_period_end boolean,
  result text NOT NULL,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.plan_switch_smoke_log TO authenticated;
GRANT ALL ON public.plan_switch_smoke_log TO service_role;

ALTER TABLE public.plan_switch_smoke_log ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins can view plan switch log" ON public.plan_switch_smoke_log;
CREATE POLICY "Admins can view plan switch log"
  ON public.plan_switch_smoke_log FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));
