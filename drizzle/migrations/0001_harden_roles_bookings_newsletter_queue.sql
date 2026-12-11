-- 1) Queue dispatcher: scheduler/backend only.
REVOKE EXECUTE ON FUNCTION public.email_queue_dispatch() FROM PUBLIC, anon, authenticated;

-- 2) has_role: a signed-in caller may only ask about themselves.
--    Backend calls (no end-user identity) keep working.
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  SELECT CASE
    WHEN auth.uid() IS NOT NULL AND _user_id IS DISTINCT FROM auth.uid() THEN false
    ELSE EXISTS (
      SELECT 1
      FROM public.user_roles
      WHERE user_id = _user_id
        AND role = _role
    )
  END
$function$;

-- 3) Bookings: admins are unrestricted only on other people's bookings.
CREATE OR REPLACE FUNCTION public.enforce_booking_status()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'public'
AS $function$
DECLARE
  is_admin boolean;
  owner_id uuid;
BEGIN
  -- Backend (service credential, no end-user identity) is unrestricted.
  IF auth.uid() IS NULL THEN
    RETURN NEW;
  END IF;

  is_admin := public.has_role(auth.uid(), 'admin'::public.app_role);
  owner_id := CASE WHEN TG_OP = 'INSERT' THEN NEW.user_id ELSE OLD.user_id END;

  -- Admins may manage other clients' bookings freely.
  IF is_admin AND owner_id IS DISTINCT FROM auth.uid() THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'INSERT' THEN
    IF NEW.status IS DISTINCT FROM 'pending' THEN
      RAISE EXCEPTION 'New bookings must start as pending' USING ERRCODE = '42501';
    END IF;
  ELSE
    IF NEW.user_id IS DISTINCT FROM OLD.user_id THEN
      RAISE EXCEPTION 'A booking cannot be moved to another account' USING ERRCODE = '42501';
    END IF;
    IF NEW.status IS DISTINCT FROM OLD.status AND NEW.status IS DISTINCT FROM 'cancelled' THEN
      IF is_admin THEN
        RAISE EXCEPTION 'Admins cannot confirm their own booking' USING ERRCODE = '42501';
      END IF;
      RAISE EXCEPTION 'Only staff can confirm or complete a booking' USING ERRCODE = '42501';
    END IF;
  END IF;
  RETURN NEW;
END;
$function$;

-- 4) Newsletter: public sign-ups always start unconfirmed (double opt-in).
ALTER TABLE public.newsletter_subscribers ALTER COLUMN is_confirmed SET DEFAULT false;

DROP POLICY IF EXISTS "Anyone can subscribe to newsletter" ON public.newsletter_subscribers;
CREATE POLICY "Anyone can subscribe to newsletter"
ON public.newsletter_subscribers
FOR INSERT
TO public
WITH CHECK (
  email IS NOT NULL
  AND length(email) >= 5 AND length(email) <= 254
  AND email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'
  AND topics_sent_count = 0
  AND array_length(topics, 1) >= 1 AND array_length(topics, 1) <= 3
  AND topics <@ ARRAY['nutrition'::text, 'performance'::text, 'psychology'::text]
  AND is_confirmed = false
  AND unsubscribed_at IS NULL
  AND last_topic_sent IS NULL
);