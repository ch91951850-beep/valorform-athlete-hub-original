DROP POLICY IF EXISTS "Users can create their own bookings" ON public.session_bookings;

REVOKE INSERT ON public.session_bookings FROM anon, authenticated;