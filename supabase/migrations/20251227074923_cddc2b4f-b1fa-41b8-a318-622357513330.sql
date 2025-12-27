-- Drop the existing SELECT policy
DROP POLICY IF EXISTS "Only service role can view subscribers" ON public.newsletter_subscribers;

-- Create a more restrictive policy with explicit role check in USING clause
-- This provides defense in depth - even if TO clause is bypassed, the USING condition protects data
CREATE POLICY "Only service role can view subscribers"
ON public.newsletter_subscribers
FOR SELECT
USING (auth.jwt() ->> 'role' = 'service_role');