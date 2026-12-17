CREATE OR REPLACE FUNCTION public.newsletter_send_welcome()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  BEGIN
    PERFORM net.http_post(
      url := 'https://vspiuakcdpfcltfzihzh.supabase.co/functions/v1/send-newsletter-confirmation',
      headers := jsonb_build_object(
        'Content-Type', 'application/json',
        'Authorization', 'Bearer ' || (
          SELECT decrypted_secret
          FROM vault.decrypted_secrets
          WHERE name = 'email_queue_service_role_key'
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
