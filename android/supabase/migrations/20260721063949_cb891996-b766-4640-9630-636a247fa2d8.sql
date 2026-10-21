
ALTER TABLE public.newsletter_subscribers
  ADD COLUMN IF NOT EXISTS topics text[] NOT NULL DEFAULT ARRAY['nutrition','performance','psychology']::text[];

ALTER TABLE public.newsletter_subscribers
  DROP CONSTRAINT IF EXISTS newsletter_topics_valid;
ALTER TABLE public.newsletter_subscribers
  ADD CONSTRAINT newsletter_topics_valid CHECK (
    array_length(topics, 1) BETWEEN 1 AND 3
    AND topics <@ ARRAY['nutrition','performance','psychology']::text[]
  );

DROP POLICY IF EXISTS "Anyone can subscribe to newsletter" ON public.newsletter_subscribers;
CREATE POLICY "Anyone can subscribe to newsletter"
  ON public.newsletter_subscribers
  FOR INSERT
  WITH CHECK (
    email IS NOT NULL
    AND length(email) BETWEEN 5 AND 254
    AND email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'
    AND is_confirmed = false
    AND topics_sent_count = 0
    AND array_length(topics, 1) BETWEEN 1 AND 3
    AND topics <@ ARRAY['nutrition','performance','psychology']::text[]
  );
