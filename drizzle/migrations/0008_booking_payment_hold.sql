ALTER TABLE public.session_bookings
  ADD COLUMN IF NOT EXISTS offer_key text,
  ADD COLUMN IF NOT EXISTS stripe_session_id text,
  ADD COLUMN IF NOT EXISTS paid_at timestamptz;

DROP INDEX IF EXISTS public.session_bookings_one_open_per_slot;
CREATE UNIQUE INDEX session_bookings_one_open_per_slot
  ON public.session_bookings (session_date, session_time)
  WHERE status IN ('awaiting_payment', 'pending', 'confirmed');

CREATE OR REPLACE FUNCTION public.booked_slots(_date date)
RETURNS TABLE(slot text)
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT to_char(b.session_time, 'HH24:MI')
  FROM public.session_bookings b
  WHERE b.session_date = _date
    AND (
      b.status IN ('pending', 'confirmed')
      OR (b.status = 'awaiting_payment' AND b.created_at > now() - interval '35 minutes')
    )
  ORDER BY 1
$$;