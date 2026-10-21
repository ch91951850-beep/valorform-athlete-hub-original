
-- 1. Realtime.messages RLS — scope subscriptions to per-user topics
ALTER TABLE IF EXISTS realtime.messages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "valorform_realtime_user_topic_select" ON realtime.messages;
DROP POLICY IF EXISTS "valorform_realtime_user_topic_insert" ON realtime.messages;
DROP POLICY IF EXISTS "valorform_realtime_admin_all" ON realtime.messages;

-- Authenticated users may only read/subscribe to topics scoped to their own uid
CREATE POLICY "valorform_realtime_user_topic_select"
  ON realtime.messages FOR SELECT TO authenticated
  USING (
    (realtime.topic() = ('purchases:' || auth.uid()::text))
    OR (realtime.topic() LIKE ('purchases:' || auth.uid()::text || ':%'))
    OR (realtime.topic() = ('user:' || auth.uid()::text))
    OR public.has_role(auth.uid(), 'admin')
  );

-- Only the same user (or admins) may broadcast to their own user-scoped topics
CREATE POLICY "valorform_realtime_user_topic_insert"
  ON realtime.messages FOR INSERT TO authenticated
  WITH CHECK (
    (realtime.topic() = ('purchases:' || auth.uid()::text))
    OR (realtime.topic() LIKE ('purchases:' || auth.uid()::text || ':%'))
    OR (realtime.topic() = ('user:' || auth.uid()::text))
    OR public.has_role(auth.uid(), 'admin')
  );

-- 2. Plan-switch smoke-test audit log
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
