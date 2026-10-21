-- Avatar bucket: replace the broad SELECT policy that allowed listing every
-- file in the bucket. Public URLs still work for direct file display on
-- public buckets; only listing/enumeration is restricted.
DROP POLICY IF EXISTS "Avatars are publicly accessible" ON storage.objects;

CREATE POLICY "Users can list their own avatars"
ON storage.objects
FOR SELECT
USING (
  bucket_id = 'avatars'
  AND auth.uid() IS NOT NULL
  AND (auth.uid())::text = (storage.foldername(name))[1]
);

-- Newsletter subscribe: keep public INSERT (double opt-in flow) but
-- replace the "true" check with email validation + length guard so
-- the policy is no longer overly permissive.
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
);
