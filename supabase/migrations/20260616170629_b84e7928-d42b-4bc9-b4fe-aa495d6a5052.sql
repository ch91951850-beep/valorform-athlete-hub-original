
-- 1. Backfill purchases.user_id from auth.users by email so we can safely drop the email fallback policy
UPDATE public.purchases p
SET user_id = u.id
FROM auth.users u
WHERE p.user_id IS NULL
  AND LOWER(p.user_email) = LOWER(u.email);

-- 2. Replace loose user policy on purchases with a strict ownership policy
DROP POLICY IF EXISTS "Users view own purchases" ON public.purchases;
CREATE POLICY "Users view own purchases"
  ON public.purchases
  FOR SELECT
  TO authenticated
  USING (auth.uid() IS NOT NULL AND auth.uid() = user_id);

-- 3. Allow authenticated users to read their own invoice PDFs
-- Path layout (set by generate-invoice-pdf): "<purchase_id>/<invoice_number>.pdf"
DROP POLICY IF EXISTS "Users read own invoices" ON storage.objects;
CREATE POLICY "Users read own invoices"
  ON storage.objects
  FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'invoices'
    AND EXISTS (
      SELECT 1 FROM public.purchases p
      WHERE p.id::text = (storage.foldername(name))[1]
        AND p.user_id = auth.uid()
    )
  );
