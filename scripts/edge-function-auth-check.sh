#!/usr/bin/env bash
# Edge-function auth lint.
#
# Security model (mirrors how Supabase actually enforces auth):
#
#   verify_jwt = true  (the platform default)
#       The Functions gateway rejects any request without a valid JWT before
#       our code runs. Nothing further is required inside the function; most
#       of ours additionally call auth.getUser()/getClaims() to resolve the
#       caller, which is good practice but not what makes them safe.
#
#   verify_jwt = false
#       The gateway lets ANY request through, so the function itself MUST
#       authenticate the caller: a provider signature check (Stripe/Resend),
#       a shared-secret comparison, or an explicit JWT/claims verification.
#
# The lint therefore reads supabase/config.toml and only demands in-function
# verification from the functions that opted out of gateway verification.
set -euo pipefail

cd "$(dirname "$0")/.."

CONFIG="supabase/config.toml"

# Functions that are intentionally, fully public (no caller authentication of
# any kind). Each entry needs a justification and must not touch privileged
# data with the service-role key on behalf of the caller.
PUBLIC_UNAUTHENTICATED=(
  "create-payment"            # public checkout entry — server-side price allowlist, no PII returned
  "exchange-rates"            # public rates feed — only validated upstream values reach the fixed id=1 cache row
  "send-order-confirmation"   # called from the payment-success page with a Stripe session id
  "notify-admin-of-purchase"  # same capability model: needs a paid `cs_` session id, re-verified with Stripe, idempotent
  "handle-email-unsubscribe"  # one-click unsubscribe; authenticated by the per-subscriber unsubscribe token in the link
)

# Accepted in-function verification signals for verify_jwt = false functions.
AUTH_PATTERNS='getClaims|auth\.getUser|parseJwtClaims|verifyWebhookRequest|constructEventAsync|stripe-signature|x-resend-webhook-secret|x-internal-replay-secret|WEBHOOK_SECRET|CRON_SECRET|timingSafeEqual|!== apiKey'

verify_jwt_for() {
  # Prints "true" / "false"; defaults to Supabase's own default of true when
  # the function has no config.toml entry.
  local fn="$1"
  local value
  value=$(awk -v fn="[functions.$fn]" '
    /^[[:space:]]*\[functions\./ {
      header = $0
      gsub(/^[[:space:]]+|[[:space:]]+$/, "", header)
      in_fn = (header == fn)
      next
    }
    in_fn && /verify_jwt/ { gsub(/[^a-z]/, "", $NF); print $NF; exit }
  ' "$CONFIG")
  echo "${value:-true}"
}

fail=0

for fn_dir in supabase/functions/*/; do
  fn=$(basename "$fn_dir")
  [ "$fn" = "_shared" ] && continue
  index="$fn_dir/index.ts"
  [ -f "$index" ] || continue

  is_public=0
  for w in "${PUBLIC_UNAUTHENTICATED[@]}"; do
    [ "$fn" = "$w" ] && is_public=1
  done
  [ "$is_public" = "1" ] && continue

  if [ "$(verify_jwt_for "$fn")" = "false" ]; then
    if ! grep -Eq "$AUTH_PATTERNS" "$index"; then
      echo "❌ $fn: verify_jwt = false but the function performs no caller verification." >&2
      echo "   Add a signature check, a shared-secret comparison, or supabase.auth.getClaims()." >&2
      fail=1
    fi
  fi
done

if [ "$fail" = "1" ]; then
  echo "Edge-function auth lint failed." >&2
  exit 1
fi
echo "🔒 All edge functions pass the auth lint."
