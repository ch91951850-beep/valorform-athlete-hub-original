-- Drop the overly permissive SELECT policy
DROP POLICY IF EXISTS "Anyone can check subscription status" ON public.newsletter_subscribers;

-- Create a restricted SELECT policy that only allows service role access
-- Regular users cannot query the subscribers list directly
-- The newsletter subscription check uses the unique constraint error code (23505)
CREATE POLICY "Only service role can view subscribers"
ON public.newsletter_subscribers
FOR SELECT
TO service_role
USING (true);

-- Add email format validation constraint
ALTER TABLE public.newsletter_subscribers 
ADD CONSTRAINT valid_email_format 
CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$' AND length(email) <= 254);

-- Note: UPDATE and DELETE policies are intentionally NOT added
-- This means no public UPDATE/DELETE access is granted
-- All modifications must be done via service role key in Edge Functions