REVOKE EXECUTE ON FUNCTION public.get_email_by_username(text) FROM anon, public;
GRANT EXECUTE ON FUNCTION public.get_email_by_username(text) TO authenticated;

CREATE OR REPLACE FUNCTION public.get_email_by_username(_username text)
RETURNS text
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  result_email text;
BEGIN
  IF auth.uid() IS NULL THEN
    RETURN NULL;
  END IF;

  SELECT u.email
  INTO result_email
  FROM auth.users u
  INNER JOIN public.profiles p ON p.user_id = u.id
  WHERE LOWER(p.username) = LOWER(_username)
  LIMIT 1;

  RETURN result_email;
END;
$$;
