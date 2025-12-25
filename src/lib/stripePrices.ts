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
  "vo2max-test": "price_1ShdfRCG0ladOQmHunc7yDVZ",           // £60
  "body-weight-test": "price_1ShdfeCG0ladOQmHr8FMCfy7",      // £20
  "lactate-test": "price_1ShdfsCG0ladOQmHrZEtFxMt",          // £50
  "performance-diagnostic": "price_1Shdg4CG0ladOQmHKhQ2iEPk", // £25
  "fat-analysis": "price_1ShdioCG0ladOQmHKJLUSfzv",          // £30
  "psychology-session": "price_1SiFUTCG0ladOQmHovE1npGG",    // £40
};

// Football session pack prices
export const FOOTBALL_SESSION_PRICES: { [key: string]: string } = {
  "solo-session": "price_1ShoppCG0ladOQmH1eKhONb3",          // £35
  "dual-force-session": "price_1ShppxCG0ladOQmHRSOWeLPP",    // £50
  "elite-trio-session": "price_1SiEhzCG0ladOQmH5S5p1hWo",    // £60
  "striker-session": "price_1SiFNsCG0ladOQmHT2ZolX29",       // £65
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
export function getStripePriceId(
  category: string,
  packType: string,
  duration: string
): string | null {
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

// Helper function to normalize duration string
export function normalizeDuration(duration: string): string {
  const durationLower = duration.toLowerCase();
  if (durationLower.includes("1 month") || durationLower === "monthly") {
    return "1 Month";
  }
  if (durationLower.includes("3 month")) {
    return "3 Months";
  }
  if (durationLower.includes("6 month")) {
    return "6 Months";
  }
  if (durationLower.includes("12 month") || durationLower.includes("year")) {
    return "12 Months";
  }
  return duration;
}

// Helper function to normalize pack type
export function normalizePackType(packType: string): string {
  // Handle various pack type formats
  if (packType.includes("1") && (packType.toLowerCase().includes("pack") || packType.toLowerCase().includes("session"))) {
    return "1-Pack";
  }
  if (packType.includes("2") && (packType.toLowerCase().includes("pack") || packType.toLowerCase().includes("session"))) {
    return "2-Pack";
  }
  if (packType.includes("3") && (packType.toLowerCase().includes("pack") || packType.toLowerCase().includes("session"))) {
    return "3-Pack";
  }
  
  // Handle "1 Pack", "2 Packs", "3 Packs" format
  if (packType === "1 Pack") return "1-Pack";
  if (packType === "2 Packs") return "2-Pack";
  if (packType === "3 Packs") return "3-Pack";
  
  return packType;
}