#!/usr/bin/env bash
# Security hardening lint — fails CI if dangerous configurations slip in.
# Requires: psql in PATH and SUPABASE_DB_URL env var (or default PG* env vars).
set -euo pipefail

PSQL=(psql -X -A -t -v ON_ERROR_STOP=1)
SQL_DIR="$(dirname "$0")"

fail() { echo "❌ $1" >&2; exit 1; }
pass() { echo "✅ $1"; }

# 1. SECURITY DEFINER functions in public must pin search_path.
unsafe=$("${PSQL[@]}" -c "
  SELECT p.proname
  FROM pg_proc p
  JOIN pg_namespace n ON n.oid = p.pronamespace
  WHERE n.nspname = 'public'
    AND p.prosecdef = true
    AND NOT EXISTS (
      SELECT 1 FROM unnest(coalesce(p.proconfig, ARRAY[]::text[])) cfg
      WHERE cfg LIKE 'search_path=%'
    );
")
[ -z "$unsafe" ] || fail "SECURITY DEFINER functions without pinned search_path: $unsafe"
pass "All SECURITY DEFINER functions in public have pinned search_path"

# 2. public-schema tables must have RLS enabled.
no_rls=$("${PSQL[@]}" -c "
  SELECT c.relname
  FROM pg_class c
  JOIN pg_namespace n ON n.oid = c.relnamespace
  WHERE n.nspname = 'public' AND c.relkind = 'r' AND c.relrowsecurity = false;
")
[ -z "$no_rls" ] || fail "Public tables without RLS: $no_rls"
pass "All public-schema tables have RLS enabled"

# 3. RLS-enabled tables must have at least one policy.
no_policy=$("${PSQL[@]}" -c "
  SELECT c.relname
  FROM pg_class c
  JOIN pg_namespace n ON n.oid = c.relnamespace
  LEFT JOIN pg_policy pol ON pol.polrelid = c.oid
  WHERE n.nspname = 'public' AND c.relkind = 'r' AND c.relrowsecurity = true
  GROUP BY c.relname
  HAVING count(pol.polname) = 0;
")
[ -z "$no_policy" ] || fail "RLS-enabled public tables with no policies (locked): $no_policy"
pass "Every RLS-enabled table has at least one policy"

# 4. user_roles must NOT grant INSERT/UPDATE/DELETE to anon or authenticated.
bad_grants=$("${PSQL[@]}" -c "
  SELECT grantee || ':' || privilege_type
  FROM information_schema.role_table_grants
  WHERE table_schema = 'public' AND table_name = 'user_roles'
    AND grantee IN ('anon', 'authenticated')
    AND privilege_type IN ('INSERT','UPDATE','DELETE');
")
[ -z "$bad_grants" ] || fail "Privilege-escalation risk on user_roles: $bad_grants"
pass "user_roles has no write grants to anon/authenticated"

echo "🔒 All security hardening checks passed."
