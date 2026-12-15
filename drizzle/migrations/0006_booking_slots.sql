CREATE OR REPLACE FUNCTION public.booked_slots(_date date)
RETURNS TABLE(slot text)
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT to_char(b.session_time, 'HH24:MI')
  FROM public.session_bookings b
  WHERE b.session_date = _date
    AND b.status IN ('pending', 'confirmed')
  ORDER BY 1
$$;

REVOKE EXECUTE ON FUNCTION public.booked_slots(date) FROM public;
GRANT EXECUTE ON FUNCTION public.booked_slots(date) TO anon, authenticated, service_role;

CREATE UNIQUE INDEX IF NOT EXISTS session_bookings_one_open_per_slot
  ON public.session_bookings (session_date, session_time)
  WHERE status IN ('pending', 'confirmed');

CREATE OR REPLACE FUNCTION public.validate_booking_slot()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'public'
AS $$
DECLARE
  dow int;
  hr int;
BEGIN
  -- Backend (no end-user identity) is unrestricted.
  IF auth.uid() IS NULL THEN
    RETURN NEW;
  END IF;

  IF NEW.session_type NOT IN (
    'evaluation', 'fat_analysis', 'football_training', 'full_body_weight', 'gym_training',
    'lactate_test', 'nutrition', 'performance_diagnostic', 'psychology', 'vo2_max'
  ) THEN
    RAISE EXCEPTION 'Unknown service' USING ERRCODE = '22023';
  END IF;

  IF NEW.notes IS NOT NULL AND char_length(NEW.notes) > 1000 THEN
    RAISE EXCEPTION 'Notes are too long' USING ERRCODE = '22023';
  END IF;

  IF TG_OP = 'UPDATE'
     AND NEW.session_date IS NOT DISTINCT FROM OLD.session_date
     AND NEW.session_time IS NOT DISTINCT FROM OLD.session_time THEN
    RETURN NEW;
  END IF;

  dow := extract(isodow FROM NEW.session_date)::int;
  hr := extract(hour FROM NEW.session_time)::int;

  IF extract(minute FROM NEW.session_time) <> 0 OR extract(second FROM NEW.session_time) <> 0 THEN
    RAISE EXCEPTION 'Appointments start on the full hour' USING ERRCODE = '22023';
  END IF;

  IF dow = 7
     OR (dow BETWEEN 1 AND 5 AND (hr < 7 OR hr > 20))
     OR (dow = 6 AND (hr < 8 OR hr > 15)) THEN
    RAISE EXCEPTION 'Outside opening hours' USING ERRCODE = '22023';
  END IF;

  IF ((NEW.session_date + NEW.session_time) AT TIME ZONE 'Europe/Berlin') <= now() THEN
    RAISE EXCEPTION 'The appointment must be in the future' USING ERRCODE = '22023';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS session_bookings_validate_slot ON public.session_bookings;
CREATE TRIGGER session_bookings_validate_slot
BEFORE INSERT OR UPDATE ON public.session_bookings
FOR EACH ROW EXECUTE FUNCTION public.validate_booking_slot();