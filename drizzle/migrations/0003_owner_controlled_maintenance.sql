CREATE TABLE public.site_maintenance (
 id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
 enabled boolean NOT NULL DEFAULT false,
 expected_ready_at timestamptz,
 updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.site_maintenance TO anon, authenticated;
GRANT UPDATE (enabled, expected_ready_at) ON public.site_maintenance TO authenticated;
GRANT ALL ON public.site_maintenance TO service_role;
ALTER TABLE public.site_maintenance ENABLE ROW LEVEL SECURITY;
CREATE POLICY maintenance_public_read ON public.site_maintenance FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY maintenance_admin_update ON public.site_maintenance FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role)) WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));
CREATE FUNCTION public.stamp_maintenance_update() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$ BEGIN NEW.updated_at := now(); RETURN NEW; END $$;
CREATE TRIGGER maintenance_updated_at BEFORE UPDATE ON public.site_maintenance FOR EACH ROW EXECUTE FUNCTION public.stamp_maintenance_update();
INSERT INTO public.site_maintenance (id, enabled) VALUES (1, false);