
REVOKE EXECUTE ON FUNCTION public.generate_purchase_display_id() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.set_purchase_display_id() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.generate_purchase_display_id() TO service_role;
GRANT EXECUTE ON FUNCTION public.set_purchase_display_id() TO service_role;
