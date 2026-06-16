// One-shot: creates the full live-mode product+price catalog in EUR.
// Returns a JSON mapping that the agent uses to rewrite src/lib/stripePrices.ts.
// Safe to re-run: each run creates NEW prices, so call once and copy result.
import Stripe from "https://esm.sh/stripe@18.5.0?target=denonext";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface PlanSpec { cat: string; pack: string; oneTime: number; months: Record<number, number>; }
const PLANS: PlanSpec[] = [
  { cat: "fitness",  pack: "1-Pack", oneTime: 7500,  months: { 3: 6800,  6: 6300,  12: 6000  } },
  { cat: "fitness",  pack: "2-Pack", oneTime: 13000, months: { 3: 11500, 6: 10700, 12: 10300 } },
  { cat: "fitness",  pack: "3-Pack", oneTime: 15000, months: { 3: 14500, 6: 13300, 12: 11700 } },
  { cat: "elite",    pack: "1-Pack", oneTime: 17500, months: { 3: 15800, 6: 14900, 12: 14000 } },
  { cat: "elite",    pack: "2-Pack", oneTime: 29500, months: { 3: 26300, 6: 24800, 12: 23400 } },
  { cat: "elite",    pack: "3-Pack", oneTime: 41000, months: { 3: 36800, 6: 34800, 12: 32800 } },
  { cat: "football", pack: "1-Pack", oneTime: 17500, months: { 3: 15800, 6: 14900, 12: 14000 } },
  { cat: "football", pack: "2-Pack", oneTime: 29500, months: { 3: 26300, 6: 24800, 12: 23400 } },
  { cat: "football", pack: "3-Pack", oneTime: 41000, months: { 3: 36800, 6: 34800, 12: 32800 } },
  { cat: "premium",  pack: "1-Pack", oneTime: 30500, months: { 3: 27300, 6: 25800, 12: 24300 } },
  { cat: "premium",  pack: "2-Pack", oneTime: 52500, months: { 3: 47300, 6: 44800, 12: 42100 } },
  { cat: "premium",  pack: "3-Pack", oneTime: 72500, months: { 3: 65300, 6: 61700, 12: 58000 } },
];

const SERVICES: Array<{ slug: string; name: string; amount: number }> = [
  { slug: "body-weight-test",       name: "Full Body Weight & Composition Test", amount: 3500  },
  { slug: "fat-analysis",           name: "Fat Analysis",                        amount: 4900  },
  { slug: "vo2max-test",            name: "VO2 Max Test",                        amount: 14900 },
  { slug: "lactate-test",           name: "Lactate Test",                        amount: 12900 },
  { slug: "performance-diagnostic", name: "Performance Diagnostic",              amount: 3500  },
  { slug: "lactate-vo2max-combo",   name: "Lactate + VO2 Max Combo",             amount: 22900 },
  { slug: "psychology-session",     name: "Psychology Session",                  amount: 4500  },
  { slug: "evaluation",             name: "Evaluation (booking fee)",            amount: 100   },
];

const FOOTBALL: Array<{ slug: string; name: string; amount: number }> = [
  { slug: "solo",    name: "Football Solo Session",           amount: 4000 },
  { slug: "dual",    name: "Football Dual / Force Session",   amount: 6000 },
  { slug: "trio",    name: "Football Trio Session",           amount: 7000 },
  { slug: "striker", name: "Football Striker Special",        amount: 7500 },
];

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  const key = Deno.env.get("STRIPE_SECRET_KEY")!;
  const stripe = new Stripe(key, { apiVersion: "2025-08-27.basil" });
  if (!key.startsWith("sk_live_")) {
    return new Response(JSON.stringify({ error: "Not a live key — aborting to avoid creating test-mode prices" }),
      { status: 400, headers: { ...cors, "Content-Type": "application/json" } });
  }

  const oneTime: Record<string, Record<string, string>> = { fitness:{}, elite:{}, football:{}, premium:{} };
  const subs: Record<string, Record<string, Record<number, string>>> = { fitness:{}, elite:{}, football:{}, premium:{} };
  const services: Record<string, string> = {};
  const football: Record<string, string> = {};

  for (const p of PLANS) {
    const product = await stripe.products.create({
      name: `${p.cat[0].toUpperCase()}${p.cat.slice(1)} ${p.pack}`,
      metadata: { category: p.cat, pack: p.pack },
    });
    const ot = await stripe.prices.create({ product: product.id, currency: "eur", unit_amount: p.oneTime });
    oneTime[p.cat][p.pack] = ot.id;
    subs[p.cat][p.pack] = {};
    for (const [m, amt] of Object.entries(p.months)) {
      const sub = await stripe.prices.create({
        product: product.id, currency: "eur", unit_amount: amt,
        recurring: { interval: "month" },
        metadata: { plan_months: m },
      });
      subs[p.cat][p.pack][Number(m)] = sub.id;
    }
  }
  for (const s of SERVICES) {
    const prod = await stripe.products.create({ name: s.name, metadata: { slug: s.slug } });
    const price = await stripe.prices.create({ product: prod.id, currency: "eur", unit_amount: s.amount });
    services[s.slug] = price.id;
  }
  for (const f of FOOTBALL) {
    const prod = await stripe.products.create({ name: f.name, metadata: { football: f.slug } });
    const price = await stripe.prices.create({ product: prod.id, currency: "eur", unit_amount: f.amount });
    football[f.slug] = price.id;
  }

  return new Response(JSON.stringify({ oneTime, subs, services, football }, null, 2),
    { headers: { ...cors, "Content-Type": "application/json" } });
});
