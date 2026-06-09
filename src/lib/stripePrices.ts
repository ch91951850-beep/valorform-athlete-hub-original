// Stripe Price ID mapping for all products (EUR, one-time)
// Category -> Pack Type -> Duration -> Price ID

export interface PriceMapping {
  [category: string]: {
    [packType: string]: {
      [duration: string]: string;
    };
  };
}

// EUR price IDs — created 2026-06 from live GBP→EUR conversion, rounded to nearest €5
export const STRIPE_PRICES: PriceMapping = {
  fitness: {
    "1-Pack": {
      "1 Month":   "price_1TgVFvCG0ladOQmHAR3tBzMw", // €75
      "3 Months":  "price_1TgVGDCG0ladOQmHSOpC4TlH", // €205
      "6 Months":  "price_1TgVGaCG0ladOQmHCOyY3KOw", // €375
      "12 Months": "price_1TgVGrCG0ladOQmHJF2AyYMh", // €725
    },
    "2-Pack": {
      "1 Month":   "price_1TgVH9CG0ladOQmHByM2lpTX", // €130
      "3 Months":  "price_1TgVHSCG0ladOQmHXDZlwnnN", // €345
      "6 Months":  "price_1TgVHiCG0ladOQmHe9U8Aaiz", // €640
      "12 Months": "price_1TgVHiCG0ladOQmHeS8qayGu", // €1,230
    },
    "3-Pack": {
      "1 Month":   "price_1TgVHjCG0ladOQmH3Ql9Rv3e", // €150
      "3 Months":  "price_1TgVHjCG0ladOQmHlaor2ZAH", // €435
      "6 Months":  "price_1TgVHkCG0ladOQmHUHdThmuQ", // €795
      "12 Months": "price_1TgVHlCG0ladOQmHE7D0Ue3u", // €1,405
    },
  },
  elite: {
    "1-Pack": {
      "1 Month":   "price_1TgVHlCG0ladOQmHqJfSpUai", // €175
      "3 Months":  "price_1TgVHmCG0ladOQmH9xyb68aP", // €475
      "6 Months":  "price_1TgVHmCG0ladOQmH7otgEMSk", // €895
      "12 Months": "price_1TgVHnCG0ladOQmHBl27kdia", // €1,685
    },
    "2-Pack": {
      "1 Month":   "price_1TgVHoCG0ladOQmHezNkqTNs", // €295
      "3 Months":  "price_1TgVHoCG0ladOQmHhuRzeuSv", // €790
      "6 Months":  "price_1TgVHpCG0ladOQmHxD2OcfnS", // €1,490
      "12 Months": "price_1TgVHpCG0ladOQmHarw5W3TA", // €2,810
    },
    "3-Pack": {
      "1 Month":   "price_1TgVHqCG0ladOQmHZBsOkV6T", // €410
      "3 Months":  "price_1TgVHrCG0ladOQmHkn03A5Re", // €1,105
      "6 Months":  "price_1TgVHrCG0ladOQmHOUtXC0fz", // €2,090
      "12 Months": "price_1TgVHsCG0ladOQmH6hPij6jh", // €3,930
    },
  },
  football: {
    "1-Pack": {
      "1 Month":   "price_1TgVI0CG0ladOQmHN9Lq2AhX", // €175
      "3 Months":  "price_1TgVI0CG0ladOQmHPIcUs2oL", // €475
      "6 Months":  "price_1TgVI1CG0ladOQmHorTfJ6JT", // €895
      "12 Months": "price_1TgVI2CG0ladOQmH0S8nFexh", // €1,685
    },
    "2-Pack": {
      "1 Month":   "price_1TgVI2CG0ladOQmHygNDPxsu", // €295
      "3 Months":  "price_1TgVI3CG0ladOQmHlN13uL0S", // €790
      "6 Months":  "price_1TgVI3CG0ladOQmH9S2lmsE1", // €1,490
      "12 Months": "price_1TgVI4CG0ladOQmHTPJRjWtY", // €2,810
    },
    "3-Pack": {
      "1 Month":   "price_1TgVI5CG0ladOQmHCVpfKjju", // €410
      "3 Months":  "price_1TgVI5CG0ladOQmHUpS3dJwe", // €1,105
      "6 Months":  "price_1TgVI6CG0ladOQmHD0mrg0Lq", // €2,090
      "12 Months": "price_1TgVI6CG0ladOQmHfFhSTdSF", // €3,930
    },
  },
};

// Individual service price IDs (EUR, one-time)
export const SERVICE_PRICES: { [key: string]: string } = {
  "body-weight-test": "price_1TgVFWCG0ladOQmHOQDS82wQ", // €35 Body Composition Analysis
  "fat-analysis":     "price_1TgVFGCG0ladOQmH6uCBRPTZ", // €49 Fat Analysis + Report
  // Coming-soon services — no checkout; kept here only for legacy lookups
  "vo2max-test":             "",
  "lactate-test":            "",
  "performance-diagnostic":  "",
  "lactate-vo2max-combo":    "",
  "psychology-session":      "",
  "evaluation":              "", // Evaluation is free
};

// Football single-session prices (EUR). Quantity multiplies via cart.
export const FOOTBALL_SESSION_PRICES: { [key: string]: string } = {
  "solo":    "price_1TgVI7CG0ladOQmH42bg3BDM", // €40
  "dual":    "price_1TgVI8CG0ladOQmHDGnZ76BV", // €60
  "trio":    "price_1TgVI8CG0ladOQmHQ9YWQ1vE", // €70
  "striker": "price_1TgVI9CG0ladOQmHdfzMW56D", // €75
};

// Premium Elite plans share Elite Athletes 2-Pack pricing (see EliteAthletesCategory).
// Premium price IDs (separate EUR products) for richer per-pack accuracy
export const PREMIUM_ELITE_PRICES: PriceMapping = {
  premium: {
    "1-Pack": {
      "1 Month":   "price_1TgVHsCG0ladOQmHyC6kcInO", // €305
      "3 Months":  "price_1TgVHtCG0ladOQmHF9gZN998", // €820
      "6 Months":  "price_1TgVHuCG0ladOQmHTNkXqEjo", // €1,550
      "12 Months": "price_1TgVHuCG0ladOQmHmOooI9Bp", // €2,920
    },
    "2-Pack": {
      "1 Month":   "price_1TgVHvCG0ladOQmHrVC8GIjP", // €525
      "3 Months":  "price_1TgVHvCG0ladOQmHk96nPZdJ", // €1,420
      "6 Months":  "price_1TgVHwCG0ladOQmHjtYeJLS0", // €2,685
      "12 Months": "price_1TgVHxCG0ladOQmHm0uKKZW3", // €5,055
    },
    "3-Pack": {
      "1 Month":   "price_1TgVHxCG0ladOQmHeWyFvNjg", // €725
      "3 Months":  "price_1TgVHyCG0ladOQmHMmhbaGrq", // €1,960
      "6 Months":  "price_1TgVHyCG0ladOQmHTdAG950Y", // €3,700
      "12 Months": "price_1TgVHzCG0ladOQmHU4YkMS0d", // €6,965
    },
  },
};

// Get Elite price ID
export function getElitePriceId(packType: string, duration: string): string | null {
  const normalizedPackType = normalizePackType(packType);
  const normalizedDuration = normalizeDuration(duration);
  return STRIPE_PRICES.elite[normalizedPackType]?.[normalizedDuration] || null;
}

// Get Premium Elite price ID
export function getPremiumElitePriceId(packType: string, duration: string): string | null {
  const normalizedPackType = normalizePackType(packType);
  const normalizedDuration = normalizeDuration(duration);
  return PREMIUM_ELITE_PRICES.premium[normalizedPackType]?.[normalizedDuration] || null;
}

// Get football session price ID — sessions handled by cart quantity
export function getFootballSessionPriceId(packType: string, _sessions: string): string | null {
  const p = packType.toLowerCase();
  if (p.includes("solo")) return FOOTBALL_SESSION_PRICES.solo;
  if (p.includes("dual") || p.includes("force")) return FOOTBALL_SESSION_PRICES.dual;
  if (p.includes("trio")) return FOOTBALL_SESSION_PRICES.trio;
  if (p.includes("striker")) return FOOTBALL_SESSION_PRICES.striker;
  return null;
}

export function getStripePriceId(
  category: string,
  packType: string,
  duration: string
): string | null {
  // Handle Premium Elite plans
  if (packType.toLowerCase().includes("2 in-person") || packType.toLowerCase().includes("2 präsenz") || packType.toLowerCase().includes("2 sesje") || packType.toLowerCase().includes("2 persoonlijk")) {
    return getPremiumElitePriceId(packType, duration);
  }

  // Handle football session packs (Solo, Dual, Trio, Striker with session counts)
  if (category === 'football') {
    const packTypeLower = packType.toLowerCase();
    if (packTypeLower.includes("solo") || packTypeLower.includes("dual") || packTypeLower.includes("force") ||
        packTypeLower.includes("trio") || packTypeLower.includes("striker special")) {
      return getFootballSessionPriceId(packType, duration);
    }
    if (packTypeLower.includes("mastery") || packTypeLower.includes("no. 9") || packTypeLower.includes("blueprint")) {
      return null;
    }
  }

  // Handle service prices
  if (category === 'service') {
    const packTypeLower = packType.toLowerCase();
    if (packTypeLower.includes("body") || packTypeLower.includes("weight") || packTypeLower.includes("composition")) return SERVICE_PRICES["body-weight-test"];
    if (packTypeLower.includes("fat") || packTypeLower.includes("fett") || packTypeLower.includes("tłuszcz") || packTypeLower.includes("vet")) return SERVICE_PRICES["fat-analysis"];
    return null;
  }

  const categoryPrices = STRIPE_PRICES[category.toLowerCase()];
  if (!categoryPrices) return null;

  const normalizedPackType = normalizePackType(packType);
  const packPrices = categoryPrices[normalizedPackType];
  if (!packPrices) return null;

  const normalizedDuration = normalizeDuration(duration);
  return packPrices[normalizedDuration] || null;
}

// Helper function to normalize duration string - supports EN, DE, PL, NL
export function normalizeDuration(duration: string): string {
  const d = duration.toLowerCase().trim();

  if (d.includes("1") && (d.includes("month") || d.includes("monat") || d.includes("miesi") || d.includes("maand"))) {
    return "1 Month";
  }
  if (d === "monthly" || d === "monatlich" || d === "miesięczn" || d === "maandelijks") {
    return "1 Month";
  }
  if (d.includes("3") && (d.includes("month") || d.includes("monat") || d.includes("miesi") || d.includes("maand"))) {
    return "3 Months";
  }
  if (d.includes("6") && (d.includes("month") || d.includes("monat") || d.includes("miesi") || d.includes("maand"))) {
    return "6 Months";
  }
  if ((d.includes("12") || d.includes("year") || d.includes("jahr") || d.includes("rok") || d.includes("jaar")) &&
      (d.includes("month") || d.includes("monat") || d.includes("miesi") || d.includes("maand") || d.includes("year") || d.includes("jahr") || d.includes("rok") || d.includes("jaar"))) {
    return "12 Months";
  }

  return duration;
}

// Helper function to normalize pack type - supports all languages
export function normalizePackType(packType: string): string {
  const p = packType.toLowerCase();

  const isPackLike = p.includes("pack") || p.includes("paket") || p.includes("pakiet") || p.includes("pakket") || p.includes("session");

  if (p.includes("1") && isPackLike) return "1-Pack";
  if (p.includes("2") && isPackLike) return "2-Pack";
  if (p.includes("3") && isPackLike) return "3-Pack";

  if (packType === "1 Pack") return "1-Pack";
  if (packType === "2 Packs") return "2-Pack";
  if (packType === "3 Packs") return "3-Pack";

  return packType;
}
