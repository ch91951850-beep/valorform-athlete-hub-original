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

// One-time EUR prices for "1 Month" plans (LIVE mode)
const ONE_TIME_PLAN_PRICES: Record<string, Record<string, string>> = {
  fitness: {
    "1-Pack": "price_1Tj0FJC9xg1C8LDYsJYIwTic", // €75
    "2-Pack": "price_1Tj0FKC9xg1C8LDYWzJXGNIt", // €130
    "3-Pack": "price_1Tj0FLC9xg1C8LDYhrKzMlS2", // €150
  },
  elite: {
    "1-Pack": "price_1Tj0FMC9xg1C8LDYHRpktcCj", // €175
    "2-Pack": "price_1Tj0FNC9xg1C8LDYUhhKmYGU", // €295
    "3-Pack": "price_1Tj0FOC9xg1C8LDYqej5jQSH", // €410
  },
  football: {
    "1-Pack": "price_1Tj0FPC9xg1C8LDYvmtm60pf", // €175
    "2-Pack": "price_1Tj0FQC9xg1C8LDYb3msORKp", // €295
    "3-Pack": "price_1Tj0FRC9xg1C8LDYb26XRlYd", // €410
  },
  premium: {
    "1-Pack": "price_1Tj0FSC9xg1C8LDYGo2t5fU1", // €305
    "2-Pack": "price_1Tj0FTC9xg1C8LDYc01RooXR", // €525
    "3-Pack": "price_1Tj0FUC9xg1C8LDYc6unkOAs", // €725
  },
};

// Recurring monthly EUR prices for "3/6/12 Months" plans (LIVE mode)
const SUBSCRIPTION_PRICES: Record<string, Record<string, Record<number, string>>> = {
  fitness: {
    "1-Pack": { 3: "price_1Tj0FJC9xg1C8LDYaF1S8N08", 6: "price_1Tj0FJC9xg1C8LDYGiZNs7RU", 12: "price_1Tj0FKC9xg1C8LDYfPzNgnmj" },
    "2-Pack": { 3: "price_1Tj0FKC9xg1C8LDYDzWOV4nf", 6: "price_1Tj0FKC9xg1C8LDYI5znK9cz", 12: "price_1Tj0FLC9xg1C8LDYhu7VFteo" },
    "3-Pack": { 3: "price_1Tj0FLC9xg1C8LDYwK8m7Gc2", 6: "price_1Tj0FLC9xg1C8LDY2QbyGfz3", 12: "price_1Tj0FMC9xg1C8LDYqho24W3W" },
  },
  elite: {
    "1-Pack": { 3: "price_1Tj0FMC9xg1C8LDY04FLpt17", 6: "price_1Tj0FNC9xg1C8LDYEQI5IWhn", 12: "price_1Tj0FNC9xg1C8LDYgjO1eoqh" },
    "2-Pack": { 3: "price_1Tj0FNC9xg1C8LDYhoYaHCUQ", 6: "price_1Tj0FOC9xg1C8LDYR1Mdf60h", 12: "price_1Tj0FOC9xg1C8LDY247SvM6K" },
    "3-Pack": { 3: "price_1Tj0FOC9xg1C8LDYRFJtsWZ1", 6: "price_1Tj0FPC9xg1C8LDYeuHjt4AV", 12: "price_1Tj0FPC9xg1C8LDYpv8NyKel" },
  },
  football: {
    "1-Pack": { 3: "price_1Tj0FQC9xg1C8LDYB30RgKVI", 6: "price_1Tj0FQC9xg1C8LDYLsxLsIH6", 12: "price_1Tj0FQC9xg1C8LDYosCqcK4r" },
    "2-Pack": { 3: "price_1Tj0FRC9xg1C8LDYyyrZqob9", 6: "price_1Tj0FRC9xg1C8LDYh8jjtVDj", 12: "price_1Tj0FRC9xg1C8LDY7mNWremi" },
    "3-Pack": { 3: "price_1Tj0FSC9xg1C8LDYPFhrfI1D", 6: "price_1Tj0FSC9xg1C8LDYDog3HOi3", 12: "price_1Tj0FSC9xg1C8LDYGzdHDfT8" },
  },
  premium: {
    "1-Pack": { 3: "price_1Tj0FTC9xg1C8LDYg2O2fMse", 6: "price_1Tj0FTC9xg1C8LDYGC3BoWJA", 12: "price_1Tj0FTC9xg1C8LDYuHTWM4mM" },
    "2-Pack": { 3: "price_1Tj0FUC9xg1C8LDYXjLkY6Tw", 6: "price_1Tj0FUC9xg1C8LDYtNydLVQy", 12: "price_1Tj0FUC9xg1C8LDYqgh1YWFj" },
    "3-Pack": { 3: "price_1Tj0FVC9xg1C8LDYSOHPHFVY", 6: "price_1Tj0FVC9xg1C8LDYvVNJjXGC", 12: "price_1Tj0FVC9xg1C8LDYiDI3jb8z" },
  },
};

// Individual service price IDs (EUR, one-time, LIVE mode)
export const SERVICE_PRICES: Record<string, string> = {
  "body-weight-test":        "price_1Tj0FVC9xg1C8LDYxEFCksfe", // €35
  "fat-analysis":            "price_1Tj0FWC9xg1C8LDYQQt6CyoJ", // €49
  "vo2max-test":             "price_1Tj0FWC9xg1C8LDY8dwcdBia", // €149
  "lactate-test":            "price_1Tj0FXC9xg1C8LDYllMQA0RE", // €129
  "performance-diagnostic":  "price_1Tj0FXC9xg1C8LDYUxfCmqI7", // €35
  "lactate-vo2max-combo":    "price_1Tj0FYC9xg1C8LDY78UyGzxI", // €229
  "psychology-session":      "price_1Tj0FYC9xg1C8LDYhUYB98j8", // €45
  "evaluation":              "price_1TjasLC9xg1C8LDYPJx21cPP", // €69
};

// Football single-session prices (EUR, one-time, LIVE mode)
export const FOOTBALL_SESSION_PRICES: Record<string, string> = {
  solo:    "price_1UmrKrC9xg1C8LDYO2a5n2L3", // €65
  dual:    "price_1UmrKwC9xg1C8LDYGt9KeVej", // €95
  trio:    "price_1UmrKxC9xg1C8LDYXOqbJML4", // €120
  striker: "price_1UmrKyC9xg1C8LDY1t5oaEkE", // €85
};

// What the site shows per football session, in EUR. The page reads these, and
// a test keeps them equal to the amounts the payment page charges.
export const FOOTBALL_SESSION_EUR: Record<string, number> = { solo: 65, dual: 95, trio: 120, striker: 85 };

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

/** Resolve saved and newly-added cart items consistently on checkout and retry. */
export function resolveCartPrice(item: {
  id: string;
  category: string;
  packType?: string;
  duration?: string;
  priceId?: string;
  mode?: BillingMode;
  monthsCount?: number;
}): PlanResolution | null {
  if (item.priceId) {
    return { priceId: item.priceId, mode: item.mode || "payment", monthsCount: item.monthsCount };
  }
  const resolved = resolvePlan(item.category, item.packType || "", item.duration || "");
  if (resolved?.priceId) return resolved;
  if (SERVICE_PRICES[item.id]) return { priceId: SERVICE_PRICES[item.id], mode: "payment" };

  // Older category-page carts omitted packType. Recover only recognized single
  // sessions, never map a discounted multi-session pack to a single-session price.
  if (item.category === "football" && /^(1 session|single session)$/i.test(item.duration || "")) {
    const match = /^football-(?:session-)?(solo|dual(?:-force)?|(?:elite-)?trio|striker(?:-special)?)(?:-|$)/i.exec(item.id);
    if (match) return resolveFootballSession(match[1]);
  }
  return null;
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

