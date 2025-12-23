// Stripe Price ID mapping for all products
// Category -> Pack Type -> Duration -> Price ID

export interface PriceMapping {
  [category: string]: {
    [packType: string]: {
      [duration: string]: string;
    };
  };
}

// Note: These price IDs map to the Stripe products created
// The prices in ViewPlans.tsx should match these Stripe products
export const STRIPE_PRICES: PriceMapping = {
  fitness: {
    "1-Pack": {
      "1 Month": "price_1ShdEuCG0ladOQmHq9X8RLJz",
      "3 Months": "price_1ShdK6CG0ladOQmH6tmz2ZNQ",
      "6 Months": "price_1ShdKkCG0ladOQmHn1epLJZL",
      "12 Months": "price_1ShdL2CG0ladOQmHPgY3UtjV",
    },
    "2-Pack": {
      "1 Month": "price_1ShdFbCG0ladOQmH3Dy6F3bD",
      "3 Months": "price_1ShdLDCG0ladOQmHAg6H05af",
      "6 Months": "price_1ShdLLCG0ladOQmHtMJkhytv",
      "12 Months": "price_1ShdLXCG0ladOQmHVRKET20T",
    },
    "3-Pack": {
      "1 Month": "price_1ShdGMCG0ladOQmH7sljJiDF",
      "3 Months": "price_1ShdLkCG0ladOQmHaBNlT7GU",
      "6 Months": "price_1ShdM0CG0ladOQmHUxIfnWkY",
      "12 Months": "price_1ShdMBCG0ladOQmHliXEVT9W",
    },
  },
  elite: {
    "1-Pack": {
      "1 Month": "price_1ShdGqCG0ladOQmHfsMhCXYp",
      "3 Months": "price_1ShdMOCG0ladOQmHYSIpyAr6",
      "6 Months": "price_1ShdMdCG0ladOQmHXhqFeULU",
      "12 Months": "price_1ShdMzCG0ladOQmHKAApQSvG",
    },
    "2-Pack": {
      "1 Month": "price_1ShdH6CG0ladOQmHOUqqSGPR",
      "3 Months": "price_1ShdNACG0ladOQmH66REKVqr",
      "6 Months": "price_1ShdNMCG0ladOQmHIsgxDR1e",
      "12 Months": "price_1ShdNbCG0ladOQmHKsIjjN6Z",
    },
    "3-Pack": {
      "1 Month": "price_1ShdHsCG0ladOQmHaQcCkpZp",
      "3 Months": "price_1ShdNkCG0ladOQmHvSHlZP7m",
      "6 Months": "price_1ShdNtCG0ladOQmHwCw9pPbT",
      "12 Months": "price_1ShdO6CG0ladOQmHJjhdbOif",
    },
  },
  football: {
    "1-Pack": {
      "1 Month": "price_1ShdIHCG0ladOQmHACCLhS8M",
      "3 Months": "price_1ShdOHCG0ladOQmHYmjAUXyb",
      "6 Months": "price_1ShdOUCG0ladOQmH6pp7AqBz",
      "12 Months": "price_1ShdOdCG0ladOQmHYsTwlDSW",
    },
    "2-Pack": {
      "1 Month": "price_1ShdIeCG0ladOQmHwwWArqJN",
      "3 Months": "price_1ShdOsCG0ladOQmHnwW14dTy",
      "6 Months": "price_1ShdP9CG0ladOQmHFKbpBuFl",
      "12 Months": "price_1ShdPJCG0ladOQmHfnzqJCQq",
    },
    "3-Pack": {
      "1 Month": "price_1ShdIsCG0ladOQmHePugqQ0Z",
      "3 Months": "price_1ShdPTCG0ladOQmHbvkj0OvD",
      "6 Months": "price_1ShdPlCG0ladOQmHkgS2CbTy",
      "12 Months": "price_1ShdPuCG0ladOQmHEDKxwJqX",
    },
  },
};

// Helper function to get price ID from cart item details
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