// Stripe Price ID mapping (EUR)
// - "1 Month" plans + individual services -> one-time payment
// - "3/6/12 Months" plans -> recurring monthly subscription, auto-cancelled after N months

export type BillingMode = "payment" | "subscription";

export interface PlanResolution {
  priceId: string;
  mode: BillingMode;
  /** number of monthly billing cycles before auto-cancel (subscriptions only) */
  monthsCount?: number;
}

// One-time EUR prices for "1 Month" plans
const ONE_TIME_PLAN_PRICES: Record<string, Record<string, string>> = {
  fitness: {
    "1-Pack": "price_1TgVFvCG0ladOQmHAR3tBzMw", // €75
    "2-Pack": "price_1TgVH9CG0ladOQmHByM2lpTX", // €130
    "3-Pack": "price_1TgVHjCG0ladOQmH3Ql9Rv3e", // €150
  },
  elite: {
    "1-Pack": "price_1TgVHlCG0ladOQmHqJfSpUai", // €175
    "2-Pack": "price_1TgVHoCG0ladOQmHezNkqTNs", // €295
    "3-Pack": "price_1TgVHqCG0ladOQmHZBsOkV6T", // €410
  },
  football: {
    "1-Pack": "price_1TgVI0CG0ladOQmHN9Lq2AhX", // €175
    "2-Pack": "price_1TgVI2CG0ladOQmHygNDPxsu", // €295
    "3-Pack": "price_1TgVI5CG0ladOQmHCVpfKjju", // €410
  },
  premium: {
    "1-Pack": "price_1TgVHsCG0ladOQmHyC6kcInO", // €305
    "2-Pack": "price_1TgVHvCG0ladOQmHrVC8GIjP", // €525
    "3-Pack": "price_1TgVHxCG0ladOQmHeWyFvNjg", // €725
  },
};

// Recurring monthly EUR prices for "3/6/12 Months" plans
// category -> pack -> months -> price ID
const SUBSCRIPTION_PRICES: Record<string, Record<string, Record<number, string>>> = {
  fitness: {
    "1-Pack": {
      3: "price_1TgVPxCG0ladOQmHakbV0oxN", // €68/mo
      6: "price_1TgVPxCG0ladOQmHLLVito7L", // €63/mo
      12: "price_1TgVPyCG0ladOQmHC5ECySEb", // €60/mo
    },
    "2-Pack": {
      3: "price_1TgVPyCG0ladOQmHSw73jFQu", // €115/mo
      6: "price_1TgVPzCG0ladOQmHvkr4ekMQ", // €107/mo
      12: "price_1TgVPzCG0ladOQmHAiEoSpTe", // €103/mo
    },
    "3-Pack": {
      3: "price_1TgVPzCG0ladOQmHYXXspmMS", // €145/mo
      6: "price_1TgVQ0CG0ladOQmHelEyC99E", // €133/mo
      12: "price_1TgVQ0CG0ladOQmHCfaHbIrU", // €117/mo
    },
  },
  elite: {
    "1-Pack": {
      3: "price_1TgVQ1CG0ladOQmHTgNuZYKX", // €158/mo
      6: "price_1TgVQ1CG0ladOQmHD8qXATDS", // €149/mo
      12: "price_1TgVQ1CG0ladOQmH4pOQgd2T", // €140/mo
    },
    "2-Pack": {
      3: "price_1TgVQ2CG0ladOQmHe0Kck34A", // €263/mo
      6: "price_1TgVQ2CG0ladOQmHG1RrH7mb", // €248/mo
      12: "price_1TgVQ3CG0ladOQmHgzrjZH1c", // €234/mo
    },
    "3-Pack": {
      3: "price_1TgVQ3CG0ladOQmHRao7szYX", // €368/mo
      6: "price_1TgVQ3CG0ladOQmHluL3Z7E9", // €348/mo
      12: "price_1TgVQ4CG0ladOQmHsBlnTtyX", // €328/mo
    },
  },
  football: {
    "1-Pack": {
      3: "price_1TgVQ4CG0ladOQmHwZhEiFH1", // €158/mo
      6: "price_1TgVQ5CG0ladOQmH6nc8AmFY", // €149/mo
      12: "price_1TgVQ5CG0ladOQmHcSIRnPRu", // €140/mo
    },
    "2-Pack": {
      3: "price_1TgVQ6CG0ladOQmHreigtsEq", // €263/mo
      6: "price_1TgVQ6CG0ladOQmHeVrNrW79", // €248/mo
      12: "price_1TgVQ6CG0ladOQmHljo59jmp", // €234/mo
    },
    "3-Pack": {
      3: "price_1TgVQ7CG0ladOQmHl9Q19SUz", // €368/mo
      6: "price_1TgVQ7CG0ladOQmHp3CTSlSu", // €348/mo
      12: "price_1TgVQ8CG0ladOQmHNsw7BSwq", // €328/mo
    },
  },
  premium: {
    "1-Pack": {
      3: "price_1TgVQ8CG0ladOQmH2clyxWGy", // €273/mo
      6: "price_1TgVQ8CG0ladOQmH4u146MJ6", // €258/mo
      12: "price_1TgVQ9CG0ladOQmHj8Gw2xVm", // €243/mo
    },
    "2-Pack": {
      3: "price_1TgVQ9CG0ladOQmH43GjH7TS", // €473/mo
      6: "price_1TgVQACG0ladOQmH1dSK8nRB", // €448/mo
      12: "price_1TgVQACG0ladOQmHT4bt57sR", // €421/mo
    },
    "3-Pack": {
      3: "price_1TgVQACG0ladOQmHWmhwhUer", // €653/mo
      6: "price_1TgVQBCG0ladOQmHNXxnV9ph", // €617/mo
      12: "price_1TgVQBCG0ladOQmHwcfNl9i1", // €580/mo
    },
  },
};

// Individual service price IDs (EUR, one-time)
export const SERVICE_PRICES: Record<string, string> = {
  "body-weight-test":        "price_1TgVFWCG0ladOQmHOQDS82wQ", // €35
  "fat-analysis":            "price_1TgVFGCG0ladOQmH6uCBRPTZ", // €49
  "vo2max-test":             "price_1TggctCG0ladOQmHUAAf11Hn", // €149
  "lactate-test":            "price_1Tggd0CG0ladOQmHmYg5nC3R", // €129
  "performance-diagnostic":  "price_1Tggd1CG0ladOQmHPGc4s8FM", // €35
  "lactate-vo2max-combo":    "price_1Tggd2CG0ladOQmHO7VTl2aR", // €229
  "psychology-session":      "price_1TggcUCG0ladOQmHTOD4Gbpk", // €45
  "evaluation":              "price_1Tggd3CG0ladOQmHag1TbIsw", // €1 booking fee
};

// Football single-session prices (EUR, one-time)
export const FOOTBALL_SESSION_PRICES: Record<string, string> = {
  solo:    "price_1TgVI7CG0ladOQmH42bg3BDM", // €40
  dual:    "price_1TgVI8CG0ladOQmHDGnZ76BV", // €60
  trio:    "price_1TgVI8CG0ladOQmHQ9YWQ1vE", // €70
  striker: "price_1TgVI9CG0ladOQmHdfzMW56D", // €75
};

// Localized duration -> canonical month count
export function durationToMonths(duration: string): number | null {
  const d = duration.toLowerCase().trim();
  if (/(^|\b)1\b/.test(d) && /(month|monat|miesi|maand)/.test(d)) return 1;
  if (/^(monthly|monatlich|miesięczn|maandelijks)$/.test(d)) return 1;
  if (/\b3\b/.test(d) && /(month|monat|miesi|maand)/.test(d)) return 3;
  if (/\b6\b/.test(d) && /(month|monat|miesi|maand)/.test(d)) return 6;
  if ((/\b12\b/.test(d) || /(year|jahr|rok|jaar)/.test(d)) &&
      /(month|monat|miesi|maand|year|jahr|rok|jaar)/.test(d)) return 12;
  return null;
}

export function normalizePackType(packType: string): string {
  const p = packType.toLowerCase();
  const packish = /(pack|paket|pakiet|pakket|session)/.test(p);
  if (/\b1\b/.test(p) && packish) return "1-Pack";
  if (/\b2\b/.test(p) && packish) return "2-Pack";
  if (/\b3\b/.test(p) && packish) return "3-Pack";
  if (packType === "1 Pack") return "1-Pack";
  if (packType === "2 Packs") return "2-Pack";
  if (packType === "3 Packs") return "3-Pack";
  return packType;
}

// Back-compat
export const normalizeDuration = (d: string): string => {
  const m = durationToMonths(d);
  return m === 1 ? "1 Month" : m ? `${m} Months` : d;
};

function resolveFootballSession(packType: string): PlanResolution | null {
  const p = packType.toLowerCase();
  if (p.includes("solo"))    return { priceId: FOOTBALL_SESSION_PRICES.solo, mode: "payment" };
  if (p.includes("dual") || p.includes("force")) return { priceId: FOOTBALL_SESSION_PRICES.dual, mode: "payment" };
  if (p.includes("trio"))    return { priceId: FOOTBALL_SESSION_PRICES.trio, mode: "payment" };
  if (p.includes("striker")) return { priceId: FOOTBALL_SESSION_PRICES.striker, mode: "payment" };
  return null;
}

// Main resolver — returns price + billing mode + months count
export function resolvePlan(
  category: string,
  packType: string,
  duration: string
): PlanResolution | null {
  const catKey = category.toLowerCase();

  // Premium Elite plans are identified by special pack type wording
  const isPremium = /(2 in-person|2 präsenz|2 sesje|2 persoonlijk)/i.test(packType);
  const effectiveCategory = isPremium ? "premium" : catKey;

  // Football session packs (Solo/Dual/Trio/Striker) — always one-time
  if (catKey === "football") {
    const pl = packType.toLowerCase();
    if (/(solo|dual|force|trio|striker special)/.test(pl)) {
      return resolveFootballSession(packType);
    }
    if (/(mastery|no\. 9|blueprint)/.test(pl)) return null; // coming soon
  }

  // Individual services — match by packType OR fall back to a name search
  if (catKey === "service") {
    const pl = packType.toLowerCase();
    if (/(body|weight|composition|skład)/.test(pl)) return { priceId: SERVICE_PRICES["body-weight-test"], mode: "payment" };
    if (/(fat|fett|tłuszcz|vet)/.test(pl))           return { priceId: SERVICE_PRICES["fat-analysis"], mode: "payment" };
    if (/combo|kombi/.test(pl))                      return { priceId: SERVICE_PRICES["lactate-vo2max-combo"], mode: "payment" };
    if (/vo2/.test(pl))                              return { priceId: SERVICE_PRICES["vo2max-test"], mode: "payment" };
    if (/lactat|mleczan/.test(pl))                   return { priceId: SERVICE_PRICES["lactate-test"], mode: "payment" };
    if (/(diagnost|performance|wydaj)/.test(pl))     return { priceId: SERVICE_PRICES["performance-diagnostic"], mode: "payment" };
    if (/(psych|mental)/.test(pl))                   return { priceId: SERVICE_PRICES["psychology-session"], mode: "payment" };
    if (/(eval|assess|ocena|beoord|bewert)/.test(pl)) return { priceId: SERVICE_PRICES["evaluation"], mode: "payment" };
    return null;
  }

  const pack = normalizePackType(packType);
  const months = durationToMonths(duration);
  if (!months) return null;

  if (months === 1) {
    const priceId = ONE_TIME_PLAN_PRICES[effectiveCategory]?.[pack];
    return priceId ? { priceId, mode: "payment" } : null;
  }

  const priceId = SUBSCRIPTION_PRICES[effectiveCategory]?.[pack]?.[months];
  return priceId ? { priceId, mode: "subscription", monthsCount: months } : null;
}

// Back-compat: returns just the price ID
export function getStripePriceId(category: string, packType: string, duration: string): string | null {
  return resolvePlan(category, packType, duration)?.priceId ?? null;
}

// ============================================================
// Back-compat exports (legacy callsites — to be migrated)
// ============================================================
export const STRIPE_PRICES = {
  fitness: {
    "1-Pack": { "1 Month": ONE_TIME_PLAN_PRICES.fitness["1-Pack"], "3 Months": SUBSCRIPTION_PRICES.fitness["1-Pack"][3], "6 Months": SUBSCRIPTION_PRICES.fitness["1-Pack"][6], "12 Months": SUBSCRIPTION_PRICES.fitness["1-Pack"][12] },
    "2-Pack": { "1 Month": ONE_TIME_PLAN_PRICES.fitness["2-Pack"], "3 Months": SUBSCRIPTION_PRICES.fitness["2-Pack"][3], "6 Months": SUBSCRIPTION_PRICES.fitness["2-Pack"][6], "12 Months": SUBSCRIPTION_PRICES.fitness["2-Pack"][12] },
    "3-Pack": { "1 Month": ONE_TIME_PLAN_PRICES.fitness["3-Pack"], "3 Months": SUBSCRIPTION_PRICES.fitness["3-Pack"][3], "6 Months": SUBSCRIPTION_PRICES.fitness["3-Pack"][6], "12 Months": SUBSCRIPTION_PRICES.fitness["3-Pack"][12] },
  },
  elite: {
    "1-Pack": { "1 Month": ONE_TIME_PLAN_PRICES.elite["1-Pack"], "3 Months": SUBSCRIPTION_PRICES.elite["1-Pack"][3], "6 Months": SUBSCRIPTION_PRICES.elite["1-Pack"][6], "12 Months": SUBSCRIPTION_PRICES.elite["1-Pack"][12] },
    "2-Pack": { "1 Month": ONE_TIME_PLAN_PRICES.elite["2-Pack"], "3 Months": SUBSCRIPTION_PRICES.elite["2-Pack"][3], "6 Months": SUBSCRIPTION_PRICES.elite["2-Pack"][6], "12 Months": SUBSCRIPTION_PRICES.elite["2-Pack"][12] },
    "3-Pack": { "1 Month": ONE_TIME_PLAN_PRICES.elite["3-Pack"], "3 Months": SUBSCRIPTION_PRICES.elite["3-Pack"][3], "6 Months": SUBSCRIPTION_PRICES.elite["3-Pack"][6], "12 Months": SUBSCRIPTION_PRICES.elite["3-Pack"][12] },
  },
  football: {
    "1-Pack": { "1 Month": ONE_TIME_PLAN_PRICES.football["1-Pack"], "3 Months": SUBSCRIPTION_PRICES.football["1-Pack"][3], "6 Months": SUBSCRIPTION_PRICES.football["1-Pack"][6], "12 Months": SUBSCRIPTION_PRICES.football["1-Pack"][12] },
    "2-Pack": { "1 Month": ONE_TIME_PLAN_PRICES.football["2-Pack"], "3 Months": SUBSCRIPTION_PRICES.football["2-Pack"][3], "6 Months": SUBSCRIPTION_PRICES.football["2-Pack"][6], "12 Months": SUBSCRIPTION_PRICES.football["2-Pack"][12] },
    "3-Pack": { "1 Month": ONE_TIME_PLAN_PRICES.football["3-Pack"], "3 Months": SUBSCRIPTION_PRICES.football["3-Pack"][3], "6 Months": SUBSCRIPTION_PRICES.football["3-Pack"][6], "12 Months": SUBSCRIPTION_PRICES.football["3-Pack"][12] },
  },
} as const;

export const PREMIUM_ELITE_PRICES = {
  premium: {
    "1-Pack": { "1 Month": ONE_TIME_PLAN_PRICES.premium["1-Pack"], "3 Months": SUBSCRIPTION_PRICES.premium["1-Pack"][3], "6 Months": SUBSCRIPTION_PRICES.premium["1-Pack"][6], "12 Months": SUBSCRIPTION_PRICES.premium["1-Pack"][12] },
    "2-Pack": { "1 Month": ONE_TIME_PLAN_PRICES.premium["2-Pack"], "3 Months": SUBSCRIPTION_PRICES.premium["2-Pack"][3], "6 Months": SUBSCRIPTION_PRICES.premium["2-Pack"][6], "12 Months": SUBSCRIPTION_PRICES.premium["2-Pack"][12] },
    "3-Pack": { "1 Month": ONE_TIME_PLAN_PRICES.premium["3-Pack"], "3 Months": SUBSCRIPTION_PRICES.premium["3-Pack"][3], "6 Months": SUBSCRIPTION_PRICES.premium["3-Pack"][6], "12 Months": SUBSCRIPTION_PRICES.premium["3-Pack"][12] },
  },
} as const;

export function getElitePriceId(packType: string, duration: string): string | null {
  return resolvePlan("elite", packType, duration)?.priceId ?? null;
}
export function getPremiumElitePriceId(packType: string, duration: string): string | null {
  // Force premium resolution regardless of pack wording
  const pack = normalizePackType(packType);
  const months = durationToMonths(duration);
  if (!months) return null;
  if (months === 1) return ONE_TIME_PLAN_PRICES.premium[pack] ?? null;
  return SUBSCRIPTION_PRICES.premium[pack]?.[months] ?? null;
}
export function getFootballSessionPriceId(packType: string, _sessions: string): string | null {
  return resolveFootballSession(packType)?.priceId ?? null;
}

// ============================================================
// Catalog inventory (admin Catalog Health page)
// ============================================================
export interface CatalogItem {
  id: string;
  group: "Plan (one-off)" | "Plan (subscription)" | "Service" | "Football session";
  label: string;
  category: string;
  packType?: string;
  duration?: string;
  monthsCount?: number;
  priceId: string;
  mode: BillingMode;
}

export function getCatalogItems(): CatalogItem[] {
  const out: CatalogItem[] = [];

  // One-off plans
  for (const [cat, packs] of Object.entries(ONE_TIME_PLAN_PRICES)) {
    for (const [pack, priceId] of Object.entries(packs)) {
      out.push({
        id: `plan:${cat}:${pack}:1`,
        group: "Plan (one-off)",
        label: `${cat} • ${pack} • 1 Month`,
        category: cat, packType: pack, duration: "1 Month",
        priceId, mode: "payment",
      });
    }
  }
  // Subscriptions
  for (const [cat, packs] of Object.entries(SUBSCRIPTION_PRICES)) {
    for (const [pack, byMonths] of Object.entries(packs)) {
      for (const [months, priceId] of Object.entries(byMonths)) {
        out.push({
          id: `plan:${cat}:${pack}:${months}`,
          group: "Plan (subscription)",
          label: `${cat} • ${pack} • ${months} Months`,
          category: cat, packType: pack, duration: `${months} Months`,
          monthsCount: Number(months),
          priceId, mode: "subscription",
        });
      }
    }
  }
  // Individual services
  for (const [id, priceId] of Object.entries(SERVICE_PRICES)) {
    out.push({
      id: `service:${id}`,
      group: "Service",
      label: id.replace(/-/g, " "),
      category: "service",
      priceId, mode: "payment",
    });
  }
  // Football sessions
  for (const [id, priceId] of Object.entries(FOOTBALL_SESSION_PRICES)) {
    out.push({
      id: `football:${id}`,
      group: "Football session",
      label: `Football • ${id}`,
      category: "football", packType: id,
      priceId, mode: "payment",
    });
  }
  return out;
}

