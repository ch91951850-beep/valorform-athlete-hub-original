ALTER TABLE public.session_bookings DROP CONSTRAINT session_bookings_status_check;
ALTER TABLE public.session_bookings ADD CONSTRAINT session_bookings_status_check
  CHECK (status = ANY (ARRAY['awaiting_payment'::text, 'pending'::text, 'confirmed'::text, 'cancelled'::text, 'completed'::text]));