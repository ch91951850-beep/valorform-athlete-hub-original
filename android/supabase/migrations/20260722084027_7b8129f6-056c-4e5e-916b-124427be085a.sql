
-- Add manage token + unsubscribe tracking to newsletter subscribers
ALTER TABLE public.newsletter_subscribers
  ADD COLUMN IF NOT EXISTS manage_token uuid NOT NULL DEFAULT gen_random_uuid(),
  ADD COLUMN IF NOT EXISTS unsubscribed_at timestamptz;

CREATE UNIQUE INDEX IF NOT EXISTS newsletter_subscribers_manage_token_key
  ON public.newsletter_subscribers(manage_token);

-- Default confirmed=true (single opt-in with thank-you email)
ALTER TABLE public.newsletter_subscribers ALTER COLUMN is_confirmed SET DEFAULT true;

-- Recreate INSERT policy without is_confirmed=false requirement
DROP POLICY IF EXISTS "Anyone can subscribe to newsletter" ON public.newsletter_subscribers;
CREATE POLICY "Anyone can subscribe to newsletter"
  ON public.newsletter_subscribers
  FOR INSERT
  WITH CHECK (
    email IS NOT NULL
    AND length(email) BETWEEN 5 AND 254
    AND email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'
    AND topics_sent_count = 0
    AND array_length(topics, 1) BETWEEN 1 AND 3
    AND topics <@ ARRAY['nutrition','performance','psychology']
  );

-- Newsletter send log for admin auditing
CREATE TABLE IF NOT EXISTS public.newsletter_send_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  subscriber_id uuid REFERENCES public.newsletter_subscribers(id) ON DELETE SET NULL,
  email text NOT NULL,
  topic text NOT NULL,
  tip_title text NOT NULL,
  status text NOT NULL,
  error_message text,
  sent_at timestamptz NOT NULL DEFAULT now()
);

GRANT ALL ON public.newsletter_send_log TO service_role;
GRANT SELECT ON public.newsletter_send_log TO authenticated;

ALTER TABLE public.newsletter_send_log ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins read newsletter send log"
  ON public.newsletter_send_log FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE INDEX IF NOT EXISTS newsletter_send_log_sent_at_idx
  ON public.newsletter_send_log(sent_at DESC);
