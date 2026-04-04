// Stripe Price ID mapping for all products
// Category -> Pack Type -> Duration -> Price ID

export interface PriceMapping {
  [category: string]: {
    [packType: string]: {
      [duration: string]: string;
    };
  };
}

// Price IDs matching the actual website prices
export const STRIPE_PRICES: PriceMapping = {
  fitness: {
    "1-Pack": {
      "1 Month": "price_1ShdYDCG0ladOQmHcRIN4Fer",      // £65
      "3 Months": "price_1Shda4CG0ladOQmHJ1OH571B",     // £175
      "6 Months": "price_1ShdaxCG0ladOQmHH3AL85gv",     // £320
      "12 Months": "price_1ShdcFCG0ladOQmH87mvNyxS",    // £620
    },
    "2-Pack": {
      "1 Month": "price_1ShdYOCG0ladOQmHqj2lWIGO",      // £110
      "3 Months": "price_1ShdaKCG0ladOQmHCNkxf8oo",     // £295
      "6 Months": "price_1ShdbKCG0ladOQmHDr7GYqDm",     // £545
      "12 Months": "price_1ShdcTCG0ladOQmHq1MxUHjh",    // £1,050
    },
    "3-Pack": {
      "1 Month": "price_1ShdZKCG0ladOQmHlb5h84Vp",      // £130
      "3 Months": "price_1ShdaXCG0ladOQmHgKpq0aIz",     // £370
      "6 Months": "price_1ShdbnCG0ladOQmHoWKJYAMR",     // £680
      "12 Months": "price_1ShdcjCG0ladOQmHs1XMa9aL",    // £1,200
    },
  },
  elite: {
    "1-Pack": {
      "1 Month": "price_1ShdGqCG0ladOQmHfsMhCXYp",      // £150
      "3 Months": "price_1ShdMOCG0ladOQmHYSIpyAr6",     // £405
      "6 Months": "price_1ShdMdCG0ladOQmHXhqFeULU",     // £765
      "12 Months": "price_1ShdMzCG0ladOQmHKAApQSvG",    // £1,440
    },
    "2-Pack": {
      "1 Month": "price_1ShdH6CG0ladOQmHOUqqSGPR",      // £250
      "3 Months": "price_1ShdNACG0ladOQmH66REKVqr",     // £675
      "6 Months": "price_1ShdNMCG0ladOQmHIsgxDR1e",     // £1,275
      "12 Months": "price_1ShdNbCG0ladOQmHKsIjjN6Z",    // £2,400
    },
    "3-Pack": {
      "1 Month": "price_1ShdHsCG0ladOQmHaQcCkpZp",      // £350
      "3 Months": "price_1ShdNkCG0ladOQmHvSHlZP7m",     // £945
      "6 Months": "price_1ShdNtCG0ladOQmHwCw9pPbT",     // £1,785
      "12 Months": "price_1ShdO6CG0ladOQmHJjhdbOif",    // £3,360
    },
  },
  football: {
    "1-Pack": {
      "1 Month": "price_1ShdIHCG0ladOQmHACCLhS8M",      // £150
      "3 Months": "price_1ShdOHCG0ladOQmHYmjAUXyb",     // £405
      "6 Months": "price_1ShdOUCG0ladOQmH6pp7AqBz",     // £765
      "12 Months": "price_1ShdOdCG0ladOQmHYsTwlDSW",    // £1,440
    },
    "2-Pack": {
      "1 Month": "price_1ShdIeCG0ladOQmHwwWArqJN",      // £250
      "3 Months": "price_1ShdOsCG0ladOQmHnwW14dTy",     // £675
      "6 Months": "price_1ShdP9CG0ladOQmHFKbpBuFl",     // £1,275
      "12 Months": "price_1ShdPJCG0ladOQmHfnzqJCQq",    // £2,400
    },
    "3-Pack": {
      "1 Month": "price_1ShdIsCG0ladOQmHePugqQ0Z",      // £350
      "3 Months": "price_1ShdPTCG0ladOQmHbvkj0OvD",     // £945
      "6 Months": "price_1ShdPlCG0ladOQmHkgS2CbTy",     // £1,785
      "12 Months": "price_1ShdPuCG0ladOQmHEDKxwJqX",    // £3,360
    },
  },
};

// Service price IDs
export const SERVICE_PRICES: { [key: string]: string } = {
  "vo2max-test": "price_1THgvtCG0ladOQmH439cQNmB",           // £100
  "body-weight-test": "price_1ShdfeCG0ladOQmHr8FMCfy7",      // £20
  "lactate-test": "price_1THgvPCG0ladOQmHprgEL3kG",          // £100
  "performance-diagnostic": "price_1Shdg4CG0ladOQmHKhQ2iEPk", // £25
  "fat-analysis": "price_1THgxoCG0ladOQmHStxItCgp",          // £0 (free)
  "psychology-session": "price_1SiFUTCG0ladOQmHovE1npGG",    // £40
  "lactate-vo2max-combo": "price_1THgwJCG0ladOQmHY9NxICjm",  // £150 combo
  "evaluation": "price_1TIXhECG0ladOQmHHq59H6iv",            // £20
};

// Football session pack prices
export const FOOTBALL_SESSION_PRICES: { [key: string]: string } = {
  "solo-1": "price_1ShoppCG0ladOQmH1eKhONb3",          // £35
  "solo-5": "price_1ShoppCG0ladOQmH1eKhONb3",          // £170 (use solo session price)
  "solo-10": "price_1ShoppCG0ladOQmH1eKhONb3",         // £310
  "solo-20": "price_1ShoppCG0ladOQmH1eKhONb3",         // £590
  "dual-1": "price_1ShppxCG0ladOQmHRSOWeLPP",          // £50
  "dual-5": "price_1ShppxCG0ladOQmHRSOWeLPP",          // £250
  "dual-10": "price_1ShppxCG0ladOQmHRSOWeLPP",         // £480
  "dual-20": "price_1ShppxCG0ladOQmHRSOWeLPP",         // £920
  "trio-1": "price_1SiEhzCG0ladOQmH5S5p1hWo",          // £60
  "trio-5": "price_1SiEhzCG0ladOQmH5S5p1hWo",          // £300
  "trio-10": "price_1SiEhzCG0ladOQmH5S5p1hWo",         // £570
  "trio-20": "price_1SiEhzCG0ladOQmH5S5p1hWo",         // £1100
  "striker-1": "price_1SiFNsCG0ladOQmHT2ZolX29",       // £65
  "striker-5": "price_1SiFNsCG0ladOQmHT2ZolX29",       // £315
  "striker-10": "price_1SiFNsCG0ladOQmHT2ZolX29",      // £620
  "striker-20": "price_1SiFNsCG0ladOQmHT2ZolX29",      // £1190
};

// Premium Elite prices (2 sessions/week per component)
export const PREMIUM_ELITE_PRICES: PriceMapping = {
  premium: {
    "1-Pack": {
      "1 Month": "price_1SiFYjCG0ladOQmHQYbAIIBx",      // £260
      "3 Months": "price_1SiFZHCG0ladOQmHhju1NhnD",     // £702
      "6 Months": "price_1SiFZTCG0ladOQmHgxgYktTC",     // £1,326
      "12 Months": "price_1SiFdaCG0ladOQmHrrArdeQd",    // £2,496
    },
    "2-Pack": {
      "1 Month": "price_1SiFdyCG0ladOQmHQBtYYMvY",      // £450
      "3 Months": "price_1SiFeuCG0ladOQmH1gVeH5sz",     // £1,215
      "6 Months": "price_1SiFfJCG0ladOQmHUvLLDo2A",     // £2,295
      "12 Months": "price_1SiFfmCG0ladOQmH6oWiHmxN",    // £4,320
    },
    "3-Pack": {
      "1 Month": "price_1SiFg8CG0ladOQmHrPSXRuVf",      // £620
      "3 Months": "price_1SiFgsCG0ladOQmHzVEi4dul",     // £1,674
      "6 Months": "price_1SiFh7CG0ladOQmHfYUdKRCo",     // £3,162
      "12 Months": "price_1SiFhhCG0ladOQmHskLvlDez",    // £5,952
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

// Get football session price ID based on pack type and session count
export function getFootballSessionPriceId(packType: string, sessions: string): string | null {
  const sessionsLower = sessions.toLowerCase();
  let sessionCount = "1";
  if (sessionsLower.includes("5")) sessionCount = "5";
  else if (sessionsLower.includes("10")) sessionCount = "10";
  else if (sessionsLower.includes("20")) sessionCount = "20";

  const packTypeLower = packType.toLowerCase();
  if (packTypeLower.includes("solo")) return FOOTBALL_SESSION_PRICES[`solo-${sessionCount}`] || null;
  if (packTypeLower.includes("dual") || packTypeLower.includes("force")) return FOOTBALL_SESSION_PRICES[`dual-${sessionCount}`] || null;
  if (packTypeLower.includes("trio")) return FOOTBALL_SESSION_PRICES[`trio-${sessionCount}`] || null;
  if (packTypeLower.includes("striker")) return FOOTBALL_SESSION_PRICES[`striker-${sessionCount}`] || null;
  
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
    // Striker Mastery and Elite No. 9 are monthly plans - no Stripe price mapping yet
    if (packTypeLower.includes("mastery") || packTypeLower.includes("no. 9") || packTypeLower.includes("blueprint")) {
      return null; // These need custom Stripe products
    }
  }

  // Handle service prices
  if (category === 'service') {
    const packTypeLower = packType.toLowerCase();
    if (packTypeLower.includes("vo2")) return SERVICE_PRICES["vo2max-test"];
    if (packTypeLower.includes("body") || packTypeLower.includes("weight")) return SERVICE_PRICES["body-weight-test"];
    if (packTypeLower.includes("lactate") || packTypeLower.includes("laktat") || packTypeLower.includes("mleczan")) return SERVICE_PRICES["lactate-test"];
    if (packTypeLower.includes("performance") || packTypeLower.includes("leistung") || packTypeLower.includes("wydol") || packTypeLower.includes("prestatie")) return SERVICE_PRICES["performance-diagnostic"];
    if (packTypeLower.includes("fat") || packTypeLower.includes("fett") || packTypeLower.includes("tłuszcz") || packTypeLower.includes("vet")) return SERVICE_PRICES["fat-analysis"];
    if (packTypeLower.includes("psycho")) return SERVICE_PRICES["psychology-session"];
    if (packTypeLower.includes("evaluat") || packTypeLower.includes("bewert") || packTypeLower.includes("ocena") || packTypeLower.includes("beoordel")) return SERVICE_PRICES["evaluation"];
    return null;
  }

  const categoryPrices = STRIPE_PRICES[category.toLowerCase()];
  if (!categoryPrices) return null;

  // Normalize pack type
  const normalizedPackType = normalizePackType(packType);
  const packPrices = categoryPrices[normalizedPackType];
  if (!packPrices) return null;

  // Normalize duration
  const normalizedDuration = normalizeDuration(duration);
  return packPrices[normalizedDuration] || null;
}

// Helper function to normalize duration string - supports EN, DE, PL, NL
export function normalizeDuration(duration: string): string {
  const d = duration.toLowerCase().trim();
  
  // Match "1 month" in all languages
  if (d.includes("1") && (d.includes("month") || d.includes("monat") || d.includes("miesi") || d.includes("maand"))) {
    return "1 Month";
  }
  if (d === "monthly" || d === "monatlich" || d === "miesięczn" || d === "maandelijks") {
    return "1 Month";
  }
  // Match "3 months"
  if (d.includes("3") && (d.includes("month") || d.includes("monat") || d.includes("miesi") || d.includes("maand"))) {
    return "3 Months";
  }
  // Match "6 months"
  if (d.includes("6") && (d.includes("month") || d.includes("monat") || d.includes("miesi") || d.includes("maand"))) {
    return "6 Months";
  }
  // Match "12 months"
  if ((d.includes("12") || d.includes("year") || d.includes("jahr") || d.includes("rok") || d.includes("jaar")) && 
      (d.includes("month") || d.includes("monat") || d.includes("miesi") || d.includes("maand") || d.includes("year") || d.includes("jahr") || d.includes("rok") || d.includes("jaar"))) {
    return "12 Months";
  }
  
  return duration;
}

// Helper function to normalize pack type - supports all languages
export function normalizePackType(packType: string): string {
  const p = packType.toLowerCase();
  
  // Handle various pack type formats in all languages
  // "pack", "paket" (DE), "pakiet" (PL), "pakket" (NL), "session"
  const isPackLike = p.includes("pack") || p.includes("paket") || p.includes("pakiet") || p.includes("pakket") || p.includes("session");
  
  if (p.includes("1") && isPackLike) return "1-Pack";
  if (p.includes("2") && isPackLike) return "2-Pack";
  if (p.includes("3") && isPackLike) return "3-Pack";
  
  // Handle "1 Pack", "2 Packs", "3 Packs" format
  if (packType === "1 Pack") return "1-Pack";
  if (packType === "2 Packs") return "2-Pack";
  if (packType === "3 Packs") return "3-Pack";
  
  return packType;
}
