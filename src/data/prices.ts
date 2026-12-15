/**
 * Every price the site shows, in EUR. Pages, page titles, structured data and
 * the price table read from here, so a price is the same on every page and in
 * every language. `prices.test.ts` checks the translated texts against it.
 */
export const TEST_PRICES = {
  bodyComp: 35,
  fatAnalysis: 49,
  evaluation: 69,
  fullEval: 69,
  lactate: 129,
  vo2: 149,
  lactateVo2: 229,
  perfDiag: 349,
  psychology: 45,
} as const;

export type TestPriceKey = keyof typeof TEST_PRICES;

export interface SessionPack {
  sessions: string;
  price: number;
  popular?: boolean;
}

const packs = (one: number, five: number, ten: number, twenty: number, unit: "Sessions" | "Pack"): SessionPack[] => [
  { sessions: "1 Session", price: one },
  { sessions: `5 ${unit}`, price: five },
  { sessions: `10 ${unit}`, price: ten, popular: true },
  { sessions: `20 ${unit}`, price: twenty },
];

/** Football individual coaching, per 45-minute session and as session packs. */
export const FOOTBALL_PACKS = {
  solo: packs(65, 299, 569, 1049, "Sessions"),
  dual: packs(95, 449, 849, 1599, "Sessions"),
  trio: packs(120, 569, 1079, 1999, "Sessions"),
  striker: packs(85, 399, 749, 1399, "Sessions"),
} as const;

/** Athletic individual coaching, per session and as session packs. */
export const ATHLETIC_PACKS = {
  solo: packs(95, 449, 849, 1599, "Pack"),
  dual: packs(145, 689, 1299, 2399, "Pack"),
  trio: packs(180, 849, 1599, 2999, "Pack"),
} as const;

/** Every euro amount a translated text may mention. */
export const ALL_SHOWN_PRICES: number[] = Array.from(
  new Set([
    ...Object.values(TEST_PRICES),
    ...Object.values(FOOTBALL_PACKS).flat().map((p) => p.price),
    ...Object.values(ATHLETIC_PACKS).flat().map((p) => p.price),
  ]),
);
