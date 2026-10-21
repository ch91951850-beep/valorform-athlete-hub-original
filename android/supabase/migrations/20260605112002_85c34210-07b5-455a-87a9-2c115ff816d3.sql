-- Newsletter: remove spoof-prone JWT role check; rely on RLS deny + service role bypass
DROP POLICY IF EXISTS "Only service role can view subscribers" ON public.newsletter_subscribers;

-- Lock down SECURITY DEFINER helpers
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;

REVOKE EXECUTE ON FUNCTION public.get_email_by_username(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_email_by_username(text) TO authenticated, service_role;