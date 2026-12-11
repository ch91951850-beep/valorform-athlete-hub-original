CREATE OR REPLACE FUNCTION public.newsletter_force_server_values()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $function$
BEGIN
  -- Browser callers never choose the confirmation/manage token or any other
  -- server-owned value: the token is only ever delivered by email.
  IF current_user IN ('anon', 'authenticated') THEN
    NEW.id := gen_random_uuid();
    NEW.manage_token := gen_random_uuid();
    NEW.is_confirmed := false;
    NEW.topics_sent_count := 0;
    NEW.last_topic_sent := NULL;
    NEW.unsubscribed_at := NULL;
    NEW.created_at := now();
    NEW.updated_at := now();
  END IF;
  RETURN NEW;
END;
$function$;

REVOKE ALL ON FUNCTION public.newsletter_force_server_values() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS trg_newsletter_force_server_values ON public.newsletter_subscribers;
CREATE TRIGGER trg_newsletter_force_server_values
BEFORE INSERT ON public.newsletter_subscribers
FOR EACH ROW EXECUTE FUNCTION public.newsletter_force_server_values();