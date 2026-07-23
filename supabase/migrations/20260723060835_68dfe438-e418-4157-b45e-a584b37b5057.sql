
-- 1. Add language column
ALTER TABLE public.newsletter_subscribers
  ADD COLUMN IF NOT EXISTS language text NOT NULL DEFAULT 'en';

-- 2. Wipe existing subscribers (and their send log)
TRUNCATE TABLE public.newsletter_send_log;
DELETE FROM public.newsletter_subscribers;

-- 3. Trigger function: fire send-newsletter-confirmation on insert
CREATE OR REPLACE FUNCTION public.newsletter_send_welcome()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  BEGIN
    PERFORM net.http_post(
      url := 'https://xlsfqlezabkohyqoutac.supabase.co/functions/v1/send-newsletter-confirmation',
      headers := jsonb_build_object(
        'Content-Type', 'application/json',
        'Authorization', 'Bearer ' || (
          SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'email_queue_service_role_key'
        )
      ),
      body := jsonb_build_object(
        'email', NEW.email,
        'language', COALESCE(NEW.language, 'en'),
        'topics', COALESCE(to_jsonb(NEW.topics), '[]'::jsonb)
      )
    );
  EXCEPTION WHEN OTHERS THEN
    RAISE WARNING 'newsletter_send_welcome failed: %', SQLERRM;
  END;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_newsletter_send_welcome ON public.newsletter_subscribers;
CREATE TRIGGER trg_newsletter_send_welcome
AFTER INSERT ON public.newsletter_subscribers
FOR EACH ROW EXECUTE FUNCTION public.newsletter_send_welcome();
