ALTER TABLE public.newsletter_subscribers
  ALTER COLUMN is_confirmed SET DEFAULT false;

CREATE OR REPLACE FUNCTION public.newsletter_force_server_values()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  NEW.manage_token := pg_catalog.gen_random_uuid();
  NEW.is_confirmed := false;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_newsletter_force_server_values
  ON public.newsletter_subscribers;
CREATE TRIGGER trg_newsletter_force_server_values
  BEFORE INSERT ON public.newsletter_subscribers
  FOR EACH ROW EXECUTE FUNCTION public.newsletter_force_server_values();

CREATE POLICY "Public inserts must be unconfirmed"
  ON public.newsletter_subscribers
  AS RESTRICTIVE
  FOR INSERT TO public
  WITH CHECK (is_confirmed = false);
