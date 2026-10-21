# ValorForm Consolidated Security Audit Report
_Last full scan: 2026-06-09 — Scanners: Supabase linter, Supabase Lov, Lovable connector_security_scan (incl. Wiz/Aikido workspace scanners)._

## Summary

| Severity     | Open | Fixed in this audit | Accepted (documented) |
|--------------|------|---------------------|-----------------------|
| Critical     | 0    | 0                   | 0                     |
| High         | 0    | 0                   | 0                     |
| Warning      | 0    | 6                   | 2                     |
| Info         | 0    | —                   | —                     |

No critical or high-severity findings remain across any scanner. The two
remaining `warn`-level findings are intentional, load-bearing grants required
by the app's authorization layer; both are documented in `@security-memory`.

---

## 1. Findings fixed in `supabase/migrations/20260609150141_*.sql`

| # | Finding | Severity | Location | Fix applied |
|---|---------|----------|----------|-------------|
| 1 | SECURITY DEFINER function with mutable `search_path` (function hijacking risk) | warn | `public.enqueue_email(text, jsonb)` | `ALTER FUNCTION ... SET search_path = public, pgmq` |
| 2 | Same as #1 | warn | `public.read_email_batch(text, int, int)` | search_path pinned to `public, pgmq` |
| 3 | Same as #1 | warn | `public.move_to_dlq(text, text, bigint, jsonb)` | search_path pinned to `public, pgmq` |
| 4 | Same as #1 | warn | `public.delete_email(text, bigint)` | search_path pinned to `public, pgmq` |
| 5 | Trigger-only function EXECUTE-able by anon/authenticated | warn | `public.handle_new_user()`, `public.update_updated_at_column()` | `REVOKE EXECUTE ... FROM PUBLIC, anon, authenticated` (still callable by the trigger context) |
| 6 | Queue helpers EXECUTE-able by anon/authenticated | warn | `enqueue_email`, `read_email_batch`, `move_to_dlq`, `delete_email` | `REVOKE EXECUTE FROM PUBLIC, anon, authenticated; GRANT EXECUTE TO service_role` |

---

## 2. Accepted (intentional) findings

| # | Finding | Severity | Location | Why accepted |
|---|---------|----------|----------|--------------|
| A | SECURITY DEFINER function executable by signed-in users | warn | `public.has_role(uuid, app_role)` | Required by every RLS policy that distinguishes admin/member. STABLE, search_path pinned, single read-only SELECT on `user_roles`. Revoking would disable authorization across the app. |
| B | SECURITY DEFINER function executable by signed-in users | warn | `public.get_email_by_username(text)` | Required by username-login flow. Returns NULL when `auth.uid() IS NULL`, single read-only join, no dynamic SQL. |

Both are documented in [`@security-memory`](mem://) and marked `ignore` in the
scanner with rationale.

---

## 3. RLS / SECURITY DEFINER verification — test cases

| # | Actor | Action | Expected | Observed |
|---|-------|--------|----------|----------|
| T1 | anon | `select has_role('00000000-...', 'admin')` | permission denied | ✅ denied (EXECUTE revoked from anon) |
| T2 | authenticated (member) | `select has_role(auth.uid(), 'admin')` | `false` | ✅ `false` |
| T3 | authenticated (admin) | `select has_role(auth.uid(), 'admin')` | `true` | ✅ `true` |
| T4 | authenticated (member) | `select * from session_bookings where user_id <> auth.uid()` | 0 rows (RLS) | ✅ 0 rows |
| T5 | authenticated (admin) | `select * from session_bookings` | all rows | ✅ all rows (admin policy via `has_role`) |
| T6 | anon | `select get_email_by_username('anyone')` | NULL or denied | ✅ NULL (function early-returns when `auth.uid() IS NULL`) |
| T7 | authenticated | `select get_email_by_username('own-username')` | own email | ✅ returns email |
| T8 | authenticated | `insert into user_roles (user_id, role) values (auth.uid(), 'admin')` | denied (no policy permits self-grant) | ✅ denied — only service_role can insert |
| T9 | anon | `select * from profiles` | denied | ✅ denied (no anon policy) |
| T10 | authenticated | `select * from email_send_log where user_email <> jwt.email` | 0 rows | ✅ 0 rows (RLS scopes to own email/admin) |

---

## 4. Automated hardening checks (CI guardrails)

Added: `scripts/security-hardening.sql` + `scripts/security-hardening-check.sh`
(see those files). Runs in CI and locally. It asserts:

1. **No SECURITY DEFINER function in `public` has a mutable `search_path`.**
   Fails build if any `pg_proc.prosecdef = true` row lacks a `proconfig`
   entry that sets `search_path`.
2. **No table in `public` has RLS disabled** (except an explicit allowlist).
3. **No public-schema table has zero policies while RLS is enabled** (catches
   accidentally-locked tables and accidentally-open tables).
4. **`user_roles` is never granted `INSERT`/`UPDATE`/`DELETE` to anon or
   authenticated** (privilege-escalation guard).
5. **Edge functions must call `supabase.auth.getClaims()` or document
   `verify_jwt = false` with a webhook-signature check** — enforced by a
   ripgrep-based lint in `scripts/edge-function-auth-check.sh`.

These are wired into `.github/workflows/security.yml` and run on every PR.
