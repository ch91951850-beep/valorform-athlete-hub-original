// Verifies that create-payment writes `service_location` into Stripe Checkout
// session metadata correctly:
//   * In-person services use the location chosen at checkout (e.g. "munich").
//   * Monthly subscription plans always use "online" regardless of input.
//
// Run: deno test --allow-net --allow-env supabase/functions/create-payment/service_location_test.ts
import 'https://deno.land/std@0.224.0/dotenv/load.ts';
import { assert, assertEquals } from 'https://deno.land/std@0.224.0/assert/mod.ts';
import Stripe from 'https://esm.sh/stripe@18.5.0?target=denonext';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL') ?? Deno.env.get('VITE_SUPABASE_URL')!;
const ANON_KEY = Deno.env.get('SUPABASE_ANON_KEY') ?? Deno.env.get('VITE_SUPABASE_PUBLISHABLE_KEY')!;
const STRIPE_KEY = Deno.env.get('STRIPE_SECRET_KEY')!;
const FN_URL = `${SUPABASE_URL}/functions/v1/create-payment`;

// In-person services (one-time, mode=payment).
const SERVICES = [
  { id: 'vo2max-test', priceId: 'price_1TggctCG0ladOQmHUAAf11Hn', name: 'VO2 Max Test' },
  { id: 'lactate-test', priceId: 'price_1Tggd0CG0ladOQmHmYg5nC3R', name: 'Lactate Test' },
  { id: 'evaluation', priceId: 'price_1Tggd3CG0ladOQmHag1TbIsw', name: 'Evaluation' },
  { id: 'fat-analysis', priceId: 'price_1TgVFGCG0ladOQmH6uCBRPTZ', name: 'Fat Analysis' },
];

// Monthly subscription plans (mode=subscription).
const PLANS = [
  { priceId: 'price_1TgVFvCG0ladOQmHAR3tBzMw', name: 'Fitness 1-Pack', category: 'fitness', packType: '1-Pack', duration: '1 Month' },
  { priceId: 'price_1TgVHlCG0ladOQmHqJfSpUai', name: 'Elite 1-Pack', category: 'elite', packType: '1-Pack', duration: '1 Month' },
];

async function callCreatePayment(body: unknown) {
  const res = await fetch(FN_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: ANON_KEY,
      authorization: `Bearer ${ANON_KEY}`,
      origin: 'http://localhost:5173',
    },
    body: JSON.stringify(body),
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`create-payment ${res.status}: ${text}`);
  return JSON.parse(text) as { urls: { url: string; mode: string }[] };
}

function sessionIdFromUrl(url: string): string {
  // Hosted Checkout URLs look like https://checkout.stripe.com/c/pay/cs_test_xxx...
  const m = url.match(/(cs_(test|live)_[A-Za-z0-9]+)/);
  if (!m) throw new Error(`Could not parse session id from URL: ${url}`);
  return m[1];
}

const stripe = new Stripe(STRIPE_KEY, { apiVersion: '2025-08-27.basil' });

Deno.test('in-person services: service_location reflects chosen location', async () => {
  assert(SUPABASE_URL && ANON_KEY && STRIPE_KEY, 'Missing required env vars');
  const email = `e2e+loc+${Date.now()}@valorform-test.local`;

  for (const svc of SERVICES) {
    const { urls } = await callCreatePayment({
      items: [{ priceId: svc.priceId, mode: 'payment', quantity: 1, name: svc.name }],
      customerEmail: email,
      inPersonLocation: 'munich',
    });
    assertEquals(urls.length, 1, `${svc.id}: expected one session`);
    const sid = sessionIdFromUrl(urls[0].url);
    const session = await stripe.checkout.sessions.retrieve(sid);
    assertEquals(
      session.metadata?.service_location,
      'munich',
      `${svc.id}: expected service_location='munich', got '${session.metadata?.service_location}'`,
    );
    assertEquals(session.mode, 'payment');
    await stripe.checkout.sessions.expire(sid).catch(() => {});
  }
});

Deno.test('monthly plans: service_location is always "online"', async () => {
  const email = `e2e+plan+${Date.now()}@valorform-test.local`;

  // Discover an actual recurring price from Stripe (price IDs in the catalogue
  // can drift between environments; we look up a live recurring one at runtime).
  const allPrices = await stripe.prices.list({ active: true, limit: 100, type: 'recurring' });
  if (allPrices.data.length === 0) {
    console.warn('No recurring prices found in Stripe — skipping subscription test');
    return;
  }
  const recurring = allPrices.data[0];

  const { urls } = await callCreatePayment({
    items: [{
      priceId: recurring.id, mode: 'subscription', quantity: 1,
      name: 'Test Plan', category: 'fitness',
      packType: '1-Pack', duration: '1 Month', monthsCount: 1,
    }],
    customerEmail: email,
    inPersonLocation: 'munich',
  });
  assertEquals(urls.length, 1, 'expected one session');
  const sid = sessionIdFromUrl(urls[0].url);
  const session = await stripe.checkout.sessions.retrieve(sid);
  assertEquals(
    session.metadata?.service_location,
    'online',
    `expected service_location='online', got '${session.metadata?.service_location}'`,
  );
  assertEquals(session.mode, 'subscription');
  await stripe.checkout.sessions.expire(sid).catch(() => {});
});
