// Realtime topic isolation test.
//
// Verifies that the RLS policies on `realtime.messages` correctly isolate
// per-user buyer topics: each user can subscribe to
//   `purchases:<their auth.uid()>`
// but NOT to `purchases:<other user's auth.uid()>`.
//
// Run from the repo root:
//   deno test -A supabase/functions/realtime-isolation-test/index.test.ts
//
// Requires VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in .env.

import "https://deno.land/std@0.224.0/dotenv/load.ts";
import { assert, assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const SUPABASE_URL = Deno.env.get("VITE_SUPABASE_URL")!;
const SUPABASE_ANON_KEY = Deno.env.get("VITE_SUPABASE_PUBLISHABLE_KEY")!;

assert(SUPABASE_URL, "VITE_SUPABASE_URL missing in .env");
assert(SUPABASE_ANON_KEY, "VITE_SUPABASE_PUBLISHABLE_KEY missing in .env");

const rand = () => Math.random().toString(36).slice(2, 10);
const makeEmail = () => `rt-test-${Date.now()}-${rand()}@valorform-test.local`;
const TEST_PASSWORD = "TestPass!" + rand();

/** Sign up a brand-new user and return { client, userId, email }. */
async function signUpUser() {
  const client = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const email = makeEmail();
  const { data, error } = await client.auth.signUp({
    email,
    password: TEST_PASSWORD,
    options: { emailRedirectTo: `${SUPABASE_URL}/test` },
  });
  if (error) throw error;
  const userId = data.user?.id;
  if (!userId) throw new Error("No user id returned from signUp");
  // If the project requires email confirmation, the session won't be present.
  // Re-sign-in with password as fallback so we have an authenticated client.
  if (!data.session) {
    const { error: sErr } = await client.auth.signInWithPassword({ email, password: TEST_PASSWORD });
    if (sErr) {
      // Auto-confirm is disabled and we don't have admin access here.
      console.warn(`[realtime-isolation] signInWithPassword failed for ${email}: ${sErr.message}`);
    }
  }
  return { client, userId, email };
}

/**
 * Subscribe to a private realtime topic and wait until either
 * `SUBSCRIBED` (success) or `CHANNEL_ERROR`/`CLOSED` (denied) is reported.
 * Returns the final status string.
 */
function subscribeAndAwait(
  client: ReturnType<typeof createClient>,
  topic: string,
  timeoutMs = 5000,
): Promise<string> {
  return new Promise((resolve) => {
    const channel = client.channel(topic, { config: { private: true } });
    const finish = (status: string) => {
      try { client.removeChannel(channel); } catch { /* ignore */ }
      resolve(status);
    };
    const timer = setTimeout(() => finish("TIMEOUT"), timeoutMs);
    channel.subscribe((status) => {
      if (
        status === "SUBSCRIBED" ||
        status === "CHANNEL_ERROR" ||
        status === "CLOSED" ||
        status === "TIMED_OUT"
      ) {
        clearTimeout(timer);
        finish(status);
      }
    });
  });
}

Deno.test("realtime topic isolation: each user can only subscribe to their own purchases topic", async () => {
  const userA = await signUpUser();
  const userB = await signUpUser();

  try {
    // Each user MUST be able to subscribe to their own purchases topic.
    const aOwn = await subscribeAndAwait(userA.client, `purchases:${userA.userId}`);
    const bOwn = await subscribeAndAwait(userB.client, `purchases:${userB.userId}`);

    // Each user MUST be blocked from subscribing to the other user's topic.
    const aCross = await subscribeAndAwait(userA.client, `purchases:${userB.userId}`);
    const bCross = await subscribeAndAwait(userB.client, `purchases:${userA.userId}`);

    // Each user MUST be blocked from arbitrary unrelated topics.
    const aRandom = await subscribeAndAwait(userA.client, `purchases:not-a-real-user-id`);

    console.log({ aOwn, bOwn, aCross, bCross, aRandom });

    assertEquals(aOwn, "SUBSCRIBED", "User A should subscribe to their own purchases topic");
    assertEquals(bOwn, "SUBSCRIBED", "User B should subscribe to their own purchases topic");

    assert(aCross !== "SUBSCRIBED", `User A must NOT subscribe to User B's topic, got: ${aCross}`);
    assert(bCross !== "SUBSCRIBED", `User B must NOT subscribe to User A's topic, got: ${bCross}`);
    assert(aRandom !== "SUBSCRIBED", `User A must NOT subscribe to arbitrary topic, got: ${aRandom}`);
  } finally {
    await userA.client.auth.signOut().catch(() => {});
    await userB.client.auth.signOut().catch(() => {});
  }
});

Deno.test("realtime topic isolation: unauthenticated client cannot subscribe to any purchases topic", async () => {
  const anon = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const fakeUserId = crypto.randomUUID();
  const status = await subscribeAndAwait(anon, `purchases:${fakeUserId}`);
  assert(status !== "SUBSCRIBED", `Anon must NOT subscribe to any private purchases topic, got: ${status}`);
});
