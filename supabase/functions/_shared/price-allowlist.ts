// Server-side allowlist of every Stripe price ID that may be checked out.
// Must stay in sync with src/lib/stripePrices.ts.
// Any priceId submitted to create-payment that is NOT in this set is rejected
// with HTTP 400, preventing price-manipulation via arbitrary Stripe price IDs.

export const ALLOWED_PRICE_IDS: ReadonlySet<string> = new Set([
  // One-time plan prices (fitness)
  "price_1Tj0FJC9xg1C8LDYsJYIwTic", "price_1Tj0FKC9xg1C8LDYWzJXGNIt", "price_1Tj0FLC9xg1C8LDYhrKzMlS2",
  // One-time plan prices (elite)
  "price_1Tj0FMC9xg1C8LDYHRpktcCj", "price_1Tj0FNC9xg1C8LDYUhhKmYGU", "price_1Tj0FOC9xg1C8LDYqej5jQSH",
  // One-time plan prices (football)
  "price_1Tj0FPC9xg1C8LDYvmtm60pf", "price_1Tj0FQC9xg1C8LDYb3msORKp", "price_1Tj0FRC9xg1C8LDYb26XRlYd",
  // One-time plan prices (premium)
  "price_1Tj0FSC9xg1C8LDYGo2t5fU1", "price_1Tj0FTC9xg1C8LDYc01RooXR", "price_1Tj0FUC9xg1C8LDYc6unkOAs",

  // Subscriptions (fitness)
  "price_1Tj0FJC9xg1C8LDYaF1S8N08", "price_1Tj0FJC9xg1C8LDYGiZNs7RU", "price_1Tj0FKC9xg1C8LDYfPzNgnmj",
  "price_1Tj0FKC9xg1C8LDYDzWOV4nf", "price_1Tj0FKC9xg1C8LDYI5znK9cz", "price_1Tj0FLC9xg1C8LDYhu7VFteo",
  "price_1Tj0FLC9xg1C8LDYwK8m7Gc2", "price_1Tj0FLC9xg1C8LDY2QbyGfz3", "price_1Tj0FMC9xg1C8LDYqho24W3W",
  // Subscriptions (elite)
  "price_1Tj0FMC9xg1C8LDY04FLpt17", "price_1Tj0FNC9xg1C8LDYEQI5IWhn", "price_1Tj0FNC9xg1C8LDYgjO1eoqh",
  "price_1Tj0FNC9xg1C8LDYhoYaHCUQ", "price_1Tj0FOC9xg1C8LDYR1Mdf60h", "price_1Tj0FOC9xg1C8LDY247SvM6K",
  "price_1Tj0FOC9xg1C8LDYRFJtsWZ1", "price_1Tj0FPC9xg1C8LDYeuHjt4AV", "price_1Tj0FPC9xg1C8LDYpv8NyKel",
  // Subscriptions (football)
  "price_1Tj0FQC9xg1C8LDYB30RgKVI", "price_1Tj0FQC9xg1C8LDYLsxLsIH6", "price_1Tj0FQC9xg1C8LDYosCqcK4r",
  "price_1Tj0FRC9xg1C8LDYyyrZqob9", "price_1Tj0FRC9xg1C8LDYh8jjtVDj", "price_1Tj0FRC9xg1C8LDY7mNWremi",
  "price_1Tj0FSC9xg1C8LDYPFhrfI1D", "price_1Tj0FSC9xg1C8LDYDog3HOi3", "price_1Tj0FSC9xg1C8LDYGzdHDfT8",
  // Subscriptions (premium)
  "price_1Tj0FTC9xg1C8LDYg2O2fMse", "price_1Tj0FTC9xg1C8LDYGC3BoWJA", "price_1Tj0FTC9xg1C8LDYuHTWM4mM",
  "price_1Tj0FUC9xg1C8LDYXjLkY6Tw", "price_1Tj0FUC9xg1C8LDYtNydLVQy", "price_1Tj0FUC9xg1C8LDYqgh1YWFj",
  "price_1Tj0FVC9xg1C8LDYSOHPHFVY", "price_1Tj0FVC9xg1C8LDYvVNJjXGC", "price_1Tj0FVC9xg1C8LDYiDI3jb8z",

  // Individual services
  "price_1Tj0FVC9xg1C8LDYxEFCksfe",
  "price_1Tj0FWC9xg1C8LDYQQt6CyoJ",
  "price_1Tj0FWC9xg1C8LDY8dwcdBia",
  "price_1Tj0FXC9xg1C8LDYllMQA0RE",
  "price_1Tj0FXC9xg1C8LDYUxfCmqI7",
  "price_1Tj0FYC9xg1C8LDY78UyGzxI",
  "price_1Tj0FYC9xg1C8LDYhUYB98j8",
  "price_1TjasLC9xg1C8LDYPJx21cPP",

  // Football single sessions (65/95/120/85 EUR)
  "price_1UmrKrC9xg1C8LDYO2a5n2L3",
  "price_1UmrKwC9xg1C8LDYGt9KeVej",
  "price_1UmrKxC9xg1C8LDYXOqbJML4",
  "price_1UmrKyC9xg1C8LDY1t5oaEkE",
  // Earlier football session prices (40/60/70/75 EUR): still sent by the
  // published site until the next publish. Remove these four afterwards.
  "price_1Tj0FZC9xg1C8LDYvZa7ZZFp",
  "price_1Tj0FZC9xg1C8LDYHcEfAk0P",
  "price_1Tj0FaC9xg1C8LDYeGTIwStA",
  "price_1Tj0FaC9xg1C8LDYGsVji7eK",
]);

export function findDisallowedPriceIds(items: Array<{ priceId?: string }>): string[] {
  const bad: string[] = [];
  for (const i of items) {
    if (!i.priceId || !ALLOWED_PRICE_IDS.has(i.priceId)) bad.push(i.priceId || "(missing)");
  }
  return bad;
}
