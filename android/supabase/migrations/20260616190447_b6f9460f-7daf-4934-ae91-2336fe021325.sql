
-- 1) Display ID + phone on purchases
ALTER TABLE public.purchases
  ADD COLUMN IF NOT EXISTS display_id TEXT,
  ADD COLUMN IF NOT EXISTS customer_phone TEXT,
  ADD COLUMN IF NOT EXISTS customer_name TEXT,
  ADD COLUMN IF NOT EXISTS receipt_pdf_path TEXT;

CREATE UNIQUE INDEX IF NOT EXISTS purchases_display_id_unique ON public.purchases(display_id) WHERE display_id IS NOT NULL;

-- Generate 6-char mixed-case alphanumeric ID (62^6 ≈ 56B combinations)
CREATE OR REPLACE FUNCTION public.generate_purchase_display_id()
RETURNS TEXT
LANGUAGE plpgsql
SET search_path = public
AS $$
DECLARE
  alphabet TEXT := 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  result TEXT;
  i INT;
  attempts INT := 0;
BEGIN
  LOOP
    result := '';
    FOR i IN 1..6 LOOP
      result := result || substr(alphabet, 1 + floor(random() * 62)::int, 1);
    END LOOP;
    -- Check uniqueness
    PERFORM 1 FROM public.purchases WHERE display_id = result;
    EXIT WHEN NOT FOUND;
    attempts := attempts + 1;
    IF attempts > 10 THEN
      RAISE EXCEPTION 'Could not generate unique display_id after 10 attempts';
    END IF;
  END LOOP;
  RETURN result;
END;
$$;

-- Trigger to auto-populate display_id on insert when null
CREATE OR REPLACE FUNCTION public.set_purchase_display_id()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF NEW.display_id IS NULL THEN
    NEW.display_id := public.generate_purchase_display_id();
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS purchases_set_display_id ON public.purchases;
CREATE TRIGGER purchases_set_display_id
  BEFORE INSERT ON public.purchases
  FOR EACH ROW EXECUTE FUNCTION public.set_purchase_display_id();

-- Backfill existing rows
UPDATE public.purchases SET display_id = public.generate_purchase_display_id() WHERE display_id IS NULL;

-- 2) Payment method snapshots (used by webhook diff + admin UI last-checked timestamp)
CREATE TABLE IF NOT EXISTS public.stripe_pm_snapshots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mode TEXT NOT NULL,
  snapshot JSONB NOT NULL,
  source TEXT NOT NULL, -- 'daily-cron' | 'manual' | 'webhook'
  diff JSONB,
  alert_sent BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_pm_snapshots_created_at ON public.stripe_pm_snapshots(created_at DESC);

GRANT SELECT ON public.stripe_pm_snapshots TO authenticated;
GRANT ALL ON public.stripe_pm_snapshots TO service_role;

ALTER TABLE public.stripe_pm_snapshots ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view PM snapshots"
  ON public.stripe_pm_snapshots FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));
