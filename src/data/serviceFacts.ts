/**
 * Appointment facts shown on service pages. One place to fill in what is still
 * open: a `null` duration renders the marked placeholder [DURATION] until the
 * owner supplies the real value. Prices mirror the price shown on the page.
 */
import { FOOTBALL_PACKS, TEST_PRICES } from "@/data/prices";

export type FactKey = "lactate" | "vo2" | "diagnostic" | "football" | "trainer";

export interface ServiceFact {
  /** Minutes, e.g. "60" or "45–60"; null = not confirmed yet. */
  durationMinutes: string | null;
  /** Fixed price in EUR per appointment. */
  price?: number;
  /** Lowest price in EUR per session when several options exist. */
  priceFrom?: number;
  /** Add the "what does it cost" question (pages that already answer it set false). */
  costFaq: boolean;
}

export const SERVICE_FACTS: Record<FactKey, ServiceFact> = {
  lactate: { durationMinutes: null, price: TEST_PRICES.lactate, costFaq: true },
  vo2: { durationMinutes: "45–60", price: TEST_PRICES.vo2, costFaq: true },
  diagnostic: { durationMinutes: null, price: TEST_PRICES.perfDiag, costFaq: true },
  football: { durationMinutes: "45", priceFrom: FOOTBALL_PACKS.solo[0].price, costFaq: true },
  trainer: { durationMinutes: null, costFaq: false },
};

export const DURATION_PLACEHOLDER = "[DURATION]";
