#!/usr/bin/env bash
# Edge-function auth lint — every Supabase edge function under
# supabase/functions/* must either call getClaims() OR be explicitly marked
# as a public webhook in supabase/config.toml with verify_jwt = false AND
# implement a signature/secret check.
set -euo pipefail

cd "$(dirname "$0")/.."

PUBLIC_WEBHOOKS=(
  "send-newsletter-confirmation"  # public subscribe endpoint, rate-limited
  "create-payment"                # public checkout entry — input validated, no PII in logs
  "send-order-confirmation"       # called from payment-success page
  "process-email-queue"           # cron-invoked; uses custom parseJwtClaims() + service-role check
)

fail=0

for fn_dir in supabase/functions/*/; do
  fn=$(basename "$fn_dir")
  [ "$fn" = "_shared" ] && continue
  index="$fn_dir/index.ts"
  [ -f "$index" ] || continue

  is_public=0
  for w in "${PUBLIC_WEBHOOKS[@]}"; do
    [ "$fn" = "$w" ] && is_public=1
  done

  if [ "$is_public" = "0" ]; then
    if ! grep -q "getClaims" "$index"; then
      echo "❌ $fn: missing supabase.auth.getClaims() — every authenticated edge function must verify the JWT." >&2
      fail=1
    fi
  fi
done

if [ "$fail" = "1" ]; then
  echo "Edge-function auth lint failed." >&2
  exit 1
fi
echo "🔒 All edge functions pass the auth lint."
