
ALTER TABLE public.newsletter_send_log
  ADD COLUMN IF NOT EXISTS kind text NOT NULL DEFAULT 'tip',
  ADD COLUMN IF NOT EXISTS language text,
  ADD COLUMN IF NOT EXISTS resend_message_id text,
  ADD COLUMN IF NOT EXISTS delivered_at timestamptz,
  ADD COLUMN IF NOT EXISTS bounced_at timestamptz,
  ADD COLUMN IF NOT EXISTS complained_at timestamptz,
  ADD COLUMN IF NOT EXISTS opened_at timestamptz,
  ADD COLUMN IF NOT EXISTS clicked_at timestamptz;

CREATE INDEX IF NOT EXISTS newsletter_send_log_resend_msg_idx
  ON public.newsletter_send_log(resend_message_id);
CREATE INDEX IF NOT EXISTS newsletter_send_log_sent_at_idx
  ON public.newsletter_send_log(sent_at DESC);

-- Admins can read the full send log for the delivery dashboard
DROP POLICY IF EXISTS "Admins can read newsletter send log" ON public.newsletter_send_log;
CREATE POLICY "Admins can read newsletter send log"
  ON public.newsletter_send_log
  FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));
