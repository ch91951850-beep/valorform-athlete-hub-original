
-- Realtime stream for live payment finalization
ALTER TABLE public.purchases REPLICA IDENTITY FULL;
DO $$ BEGIN
  PERFORM 1 FROM pg_publication_tables WHERE pubname='supabase_realtime' AND schemaname='public' AND tablename='purchases';
  IF NOT FOUND THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.purchases;
  END IF;
END $$;

-- Track refund/cancellation timestamps and notification state
ALTER TABLE public.purchases
  ADD COLUMN IF NOT EXISTS refunded_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS canceled_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS refund_amount_cents INTEGER,
  ADD COLUMN IF NOT EXISTS notification_status TEXT;

-- Webhook replay audit log (admin-only)
CREATE TABLE IF NOT EXISTS public.webhook_replay_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  stripe_event_id TEXT NOT NULL,
  event_type TEXT,
  forced BOOLEAN NOT NULL DEFAULT FALSE,
  result TEXT NOT NULL,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT ON public.webhook_replay_log TO authenticated;
GRANT ALL ON public.webhook_replay_log TO service_role;
ALTER TABLE public.webhook_replay_log ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view replay log"
  ON public.webhook_replay_log FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Service role inserts replay log"
  ON public.webhook_replay_log FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'admin') AND admin_user_id = auth.uid());
