CREATE TABLE public.exchange_rate_cache (
  id smallint PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  rates jsonb NOT NULL,
  fetched_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.exchange_rate_cache TO service_role;
ALTER TABLE public.exchange_rate_cache ENABLE ROW LEVEL SECURITY;