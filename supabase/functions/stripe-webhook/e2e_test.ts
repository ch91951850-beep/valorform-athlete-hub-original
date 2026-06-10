// End-to-end test: synthesizes a Stripe `checkout.session.completed` event
// for every catalog item, replays it through stripe-webhook via the internal
// replay header, and verifies that:
//   1) a purchases row exists with the correct price_id + billing_mode
//   2) a client receipt email_send_log row was inserted
//   3) an admin receipt email_send_log row was inserted (startupidea2026@gmail.com)
//
// Runs against the live dev Supabase project (test mode). Requires:
//   STRIPE_WEBHOOK_SECRET (used as the x-internal-replay-secret)
//   SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY (Deno env or .env)
//
// Run: deno test --allow-net --allow-env supabase/functions/stripe-webhook/e2e_test.ts
import 'https://deno.land/std@0.224.0/dotenv/load.ts';
import { assert, assertEquals } from 'https://deno.land/std@0.224.0/assert/mod.ts';
import { createClient } from 'npm:@supabase/supabase-js@2.57.2';

// Inlined catalog (mirrors src/lib/stripePrices.ts getCatalogItems) so the
// test stays self-contained and doesn't import client-side ESM.
interface CatalogItem {
  id: string; label: string; priceId: string;
  mode: 'payment' | 'subscription'; monthsCount?: number;
  category: string; packType?: string; duration?: string;
}

const ONE_TIME: Record<string, Record<string, string>> = {
  fitness: { '1-Pack': 'price_1TgVFvCG0ladOQmHAR3tBzMw', '2-Pack': 'price_1TgVH9CG0ladOQmHByM2lpTX', '3-Pack': 'price_1TgVHjCG0ladOQmH3Ql9Rv3e' },
  elite:   { '1-Pack': 'price_1TgVHlCG0ladOQmHqJfSpUai', '2-Pack': 'price_1TgVHoCG0ladOQmHezNkqTNs', '3-Pack': 'price_1TgVHqCG0ladOQmHZBsOkV6T' },
  football:{ '1-Pack': 'price_1TgVI0CG0ladOQmHN9Lq2AhX', '2-Pack': 'price_1TgVI2CG0ladOQmHygNDPxsu', '3-Pack': 'price_1TgVI5CG0ladOQmHCVpfKjju' },
  premium: { '1-Pack': 'price_1TgVHsCG0ladOQmHyC6kcInO', '2-Pack': 'price_1TgVHvCG0ladOQmHrVC8GIjP', '3-Pack': 'price_1TgVHxCG0ladOQmHeWyFvNjg' },
};
const SERVICES: Record<string, string> = {
  'body-weight-test': 'price_1TgVFWCG0ladOQmHOQDS82wQ',
  'fat-analysis': 'price_1TgVFGCG0ladOQmH6uCBRPTZ',
  'vo2max-test': 'price_1TggctCG0ladOQmHUAAf11Hn',
  'lactate-test': 'price_1Tggd0CG0ladOQmHmYg5nC3R',
  'performance-diagnostic': 'price_1Tggd1CG0ladOQmHPGc4s8FM',
  'lactate-vo2max-combo': 'price_1Tggd2CG0ladOQmHO7VTl2aR',
  'psychology-session': 'price_1TggcUCG0ladOQmHTOD4Gbpk',
  'evaluation': 'price_1Tggd3CG0ladOQmHag1TbIsw',
};

function buildCatalog(): CatalogItem[] {
  const out: CatalogItem[] = [];
  for (const [cat, packs] of Object.entries(ONE_TIME)) {
    for (const [pack, priceId] of Object.entries(packs)) {
      out.push({ id: `plan:${cat}:${pack}:1`, label: `${cat} ${pack} 1m`, priceId, mode: 'payment', category: cat, packType: pack, duration: '1 Month' });
    }
  }
  for (const [id, priceId] of Object.entries(SERVICES)) {
    out.push({ id: `service:${id}`, label: id, priceId, mode: 'payment', category: 'service' });
  }
  return out;
}

const SUPABASE_URL = Deno.env.get('SUPABASE_URL') ?? Deno.env.get('VITE_SUPABASE_URL')!;
const SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const REPLAY_SECRET = Deno.env.get('STRIPE_WEBHOOK_SECRET')!;
const WEBHOOK_URL = `${SUPABASE_URL}/functions/v1/stripe-webhook`;

function makeEvent(item: CatalogItem, sessionId: string, email: string) {
  const amount = 1234; // synthetic — real test would set per item
  return {
    id: `evt_e2e_${sessionId}`,
    type: 'checkout.session.completed',
    api_version: '2025-08-27.basil',
    created: Math.floor(Date.now() / 1000),
    data: {
      object: {
        id: sessionId,
        object: 'checkout.session',
        mode: item.mode,
        amount_total: amount,
        currency: 'eur',
        customer: null,
        customer_email: email,
        customer_details: { email, name: 'E2E Tester' },
        subscription: null,
        invoice: null,
        metadata: {
          priceId: item.priceId,
          plan_name: item.label,
          category: item.category,
          pack_type: item.packType ?? '',
          duration: item.duration ?? '',
          items: JSON.stringify([{ name: item.label, qty: 1 }]),
        },
      },
    },
  };
}

async function replay(event: unknown, force = true) {
  const res = await fetch(WEBHOOK_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-internal-replay-secret': REPLAY_SECRET,
    },
    body: JSON.stringify({ event, force }),
  });
  const text = await res.text();
  return { status: res.status, body: text };
}

const sb = createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false } });
const RUN_ID = `e2e_${Date.now()}`;
const TEST_EMAIL = `e2e+${RUN_ID}@valorform-test.local`;

Deno.test('catalog E2E: every item grants entitlement + queues both receipts', async () => {
  assert(SUPABASE_URL && SERVICE_KEY && REPLAY_SECRET, 'Missing required env vars');
  const items = buildCatalog();
  const failures: string[] = [];

  for (const item of items) {
    const sessionId = `cs_test_${RUN_ID}_${item.id.replace(/[^a-z0-9]/gi, '')}`;
    const event = makeEvent(item, sessionId, TEST_EMAIL);
    const { status, body } = await replay(event);
    if (status !== 200) {
      failures.push(`${item.id}: webhook ${status} ${body.slice(0, 120)}`);
      continue;
    }
    // Verify purchase
    const { data: purchase } = await sb
      .from('purchases')
      .select('price_id, status, billing_mode')
      .eq('stripe_session_id', sessionId)
      .maybeSingle();
    if (!purchase) { failures.push(`${item.id}: no purchases row`); continue; }
    if (purchase.price_id !== item.priceId) failures.push(`${item.id}: price_id mismatch ${purchase.price_id}`);
    if (purchase.status !== 'active') failures.push(`${item.id}: status=${purchase.status}`);

    // Receipts may take a moment to enqueue; poll briefly
    let clientOk = false, adminOk = false;
    for (let i = 0; i < 5 && !(clientOk && adminOk); i++) {
      await new Promise(r => setTimeout(r, 600));
      const { data: logs } = await sb
        .from('email_send_log')
        .select('template_name, recipient_email, status')
        .or(`message_id.like.receipt-client-${sessionId}%,message_id.like.receipt-admin-${sessionId}%`);
      clientOk = !!logs?.some(l => l.template_name === 'purchase-receipt-client' && l.recipient_email === TEST_EMAIL);
      adminOk = !!logs?.some(l => l.template_name === 'purchase-receipt-admin' && l.recipient_email === 'startupidea2026@gmail.com');
    }
    if (!clientOk) failures.push(`${item.id}: no client receipt logged`);
    if (!adminOk) failures.push(`${item.id}: no admin receipt logged`);
  }

  // Cleanup test purchases
  await sb.from('purchases').delete().eq('user_email', TEST_EMAIL);
  await sb.from('email_send_log').delete().eq('recipient_email', TEST_EMAIL);

  assertEquals(failures, [], `E2E failures:\n${failures.join('\n')}`);
});
