/**
 * Intended EUR amounts (in cents) per Stripe price ID.
 * Source of truth for the admin price audit. Compare against Stripe live prices.
 */
export const INTENDED_PRICE_AMOUNTS_EUR: Record<string, { amount: number; label: string }> = {
  // ---- Services (one-time) ----
  "price_1Tj0FVC9xg1C8LDYxEFCksfe": { amount: 3500, label: "Body Composition / Weight Test" },
  "price_1Tj0FWC9xg1C8LDYQQt6CyoJ": { amount: 4900, label: "Fat Analysis" },
  "price_1Tj0FWC9xg1C8LDY8dwcdBia": { amount: 14900, label: "VO₂ Max Test" },
  "price_1Tj0FXC9xg1C8LDYllMQA0RE": { amount: 12900, label: "Lactate Test" },
  "price_1Tj0FXC9xg1C8LDYUxfCmqI7": { amount: 3500, label: "Performance Diagnostic" },
  "price_1Tj0FYC9xg1C8LDY78UyGzxI": { amount: 22900, label: "Lactate + VO₂ Max Combo" },
  "price_1Tj0FYC9xg1C8LDYhUYB98j8": { amount: 4500, label: "Psychology Session" },
  "price_1TjasLC9xg1C8LDYPJx21cPP": { amount: 6900, label: "Evaluation" },

  // ---- Football sessions (one-time) ----
  "price_1UmrKrC9xg1C8LDYO2a5n2L3": { amount: 6500, label: "Football Solo" },
  "price_1UmrKwC9xg1C8LDYGt9KeVej": { amount: 9500, label: "Football Dual" },
  "price_1UmrKxC9xg1C8LDYXOqbJML4": { amount: 12000, label: "Football Trio" },
  "price_1UmrKyC9xg1C8LDY1t5oaEkE": { amount: 8500, label: "Football Striker" },

  // ---- One-month plans (one-time) ----
  "price_1Tj0FJC9xg1C8LDYsJYIwTic": { amount: 7500,  label: "Fitness 1-Pack • 1 Month" },
  "price_1Tj0FKC9xg1C8LDYWzJXGNIt": { amount: 13000, label: "Fitness 2-Pack • 1 Month" },
  "price_1Tj0FLC9xg1C8LDYhrKzMlS2": { amount: 15000, label: "Fitness 3-Pack • 1 Month" },
  "price_1Tj0FMC9xg1C8LDYHRpktcCj": { amount: 17500, label: "Elite 1-Pack • 1 Month" },
  "price_1Tj0FNC9xg1C8LDYUhhKmYGU": { amount: 29500, label: "Elite 2-Pack • 1 Month" },
  "price_1Tj0FOC9xg1C8LDYqej5jQSH": { amount: 41000, label: "Elite 3-Pack • 1 Month" },
  "price_1Tj0FPC9xg1C8LDYvmtm60pf": { amount: 17500, label: "Football 1-Pack • 1 Month" },
  "price_1Tj0FQC9xg1C8LDYb3msORKp": { amount: 29500, label: "Football 2-Pack • 1 Month" },
  "price_1Tj0FRC9xg1C8LDYb26XRlYd": { amount: 41000, label: "Football 3-Pack • 1 Month" },
  "price_1Tj0FSC9xg1C8LDYGo2t5fU1": { amount: 30500, label: "Premium 1-Pack • 1 Month" },
  "price_1Tj0FTC9xg1C8LDYc01RooXR": { amount: 52500, label: "Premium 2-Pack • 1 Month" },
  "price_1Tj0FUC9xg1C8LDYc6unkOAs": { amount: 72500, label: "Premium 3-Pack • 1 Month" },
};
