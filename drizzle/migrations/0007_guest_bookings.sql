ALTER TABLE public.session_bookings ALTER COLUMN user_id DROP NOT NULL;
ALTER TABLE public.session_bookings
  ADD COLUMN IF NOT EXISTS guest_name text,
  ADD COLUMN IF NOT EXISTS guest_email text,
  ADD COLUMN IF NOT EXISTS guest_phone text;
ALTER TABLE public.session_bookings
  ADD CONSTRAINT session_bookings_has_contact
  CHECK (user_id IS NOT NULL OR (guest_name IS NOT NULL AND guest_email IS NOT NULL));

CREATE OR REPLACE FUNCTION public.validate_booking_slot()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'public'
AS $$
DECLARE
  dow int;
  hr int;
BEGIN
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