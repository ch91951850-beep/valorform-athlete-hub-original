
## Security rules (backend functions)
- Functions that only other backend code may call verify the caller with `isServiceRoleRequest` from `supabase/functions/_shared/service-auth.ts`; never decode a JWT and trust its role claim. Why: unverified tokens let anyone send emails.
- Never log email addresses, tokens or other personal data in edge functions; log template names and ids instead.
- Functions that email a client take a record id (e.g. `bookingId`) and resolve the recipient server-side; never accept a recipient address from the request.
- Username sign-in goes through the `login-with-username` function; `get_email_by_username` is not callable from the browser. Why: it leaked account emails.
- `session_bookings.status` is guarded by the `enforce_booking_status` trigger: clients create `pending` and may only set `cancelled`; confirming is admin/backend only.
- `android/` holds a mirror of `src/` and `supabase/functions/`; apply every change to both copies.
- Keep `android/index.html` synchronized with the root entry; both prebuild hooks validate entry completeness to catch truncated exports before Vite.
- Public checkout must never attach existing Stripe customers from submitted emails; isolate session retry keys by email and security version so guest requests cannot reuse legacy customer-bound sessions.
