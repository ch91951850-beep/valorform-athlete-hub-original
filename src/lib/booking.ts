/**
 * What the booking page offers and when. Start times follow the opening hours
 * (Monday–Friday 07:00–21:00, Saturday 08:00–16:00): full hours, the last one
 * an hour before closing. The database enforces the same rule, and the server
 * list in supabase/functions/_shared/booking-offers.ts mirrors BOOKING_OFFERS
 * (kept equal by booking.test.ts).
 */
import { FOOTBALL_SESSION_EUR, FOOTBALL_SESSION_PRICES, SERVICE_PRICES } from "@/lib/stripePrices";
import { TEST_PRICES } from "@/data/prices";

export interface BookingOffer {
  key: string;
  /** Translation key of the service name. */
  titleKey: string;
  /** Untranslated option name shown after the service name, e.g. "Solo". */
  variant?: string;
  priceId: string;
  /** Price in EUR as shown on the site. */
  eur: number;
  /** The service's own page. */
  path: string;
}

const football = (variant: "solo" | "dual" | "trio" | "striker", label: string): BookingOffer => ({
  key: `football-${variant}`,
  titleKey: "services.footballTraining",
  variant: label,
  priceId: FOOTBALL_SESSION_PRICES[variant],
  eur: FOOTBALL_SESSION_EUR[variant],
  path: "/services/football-training",
});

export const BOOKING_OFFERS: BookingOffer[] = [
  { key: "evaluation", titleKey: "services.evaluation", priceId: SERVICE_PRICES["evaluation"], eur: TEST_PRICES.evaluation, path: "/services/evaluation" },
  { key: "fat-analysis", titleKey: "services.fatAnalysis", priceId: SERVICE_PRICES["fat-analysis"], eur: TEST_PRICES.fatAnalysis, path: "/services/fat-analysis" },
  football("solo", "Solo"),
  football("dual", "Dual"),
  football("trio", "Trio"),
  football("striker", "Striker"),
  { key: "full-body-weight", titleKey: "services.fullBodyWeight", priceId: SERVICE_PRICES["body-weight-test"], eur: TEST_PRICES.bodyComp, path: "/services/full-body-weight" },
  { key: "psychology", titleKey: "services.psychology", priceId: SERVICE_PRICES["psychology-session"], eur: TEST_PRICES.psychology, path: "/services/psychology" },
];

/** Services without an online appointment: priced on request, or not available yet. */
export const OTHER_SERVICES: Array<{ titleKey: string; path: string; reason: "request" | "soon" }> = [
  { titleKey: "services.gymTraining", path: "/services/gym-training", reason: "request" },
  { titleKey: "services.lactateTest", path: "/services/lactate-test", reason: "soon" },
  { titleKey: "services.nutrition", path: "/services/nutrition", reason: "request" },
  { titleKey: "services.performanceDiagnostic", path: "/services/performance-diagnostic", reason: "soon" },
  { titleKey: "services.vo2Max", path: "/services/vo2-max", reason: "soon" },
];

export const findOffer = (key: string | null | undefined) => BOOKING_OFFERS.find((o) => o.key === key);

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const hour = (h: number) => `${String(h).padStart(2, "0")}:00`;

/** 0 = Sunday … 6 = Saturday for a calendar day, independent of the visitor's time zone. */
const weekday = (date: string) => new Date(`${date}T12:00:00Z`).getUTCDay();

/** Every start time the opening hours allow on that day. */
export function slotsForDay(date: string): string[] {
  if (!DATE_RE.test(date)) return [];
  const day = weekday(date);
  if (Number.isNaN(day) || day === 0) return [];
  const [first, last] = day === 6 ? [8, 15] : [7, 20];
  return Array.from({ length: last - first + 1 }, (_, i) => hour(first + i));
}

/** Current date and time at the studio ("yyyy-MM-dd HH:mm"), whatever the visitor's clock says. */
export function studioNow(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false,
  }).format(now).replace(",", "");
}

/** Start times that can still be booked: inside opening hours, in the future, not taken. */
export function freeSlots(date: string, taken: readonly string[] = [], now: Date = new Date()): string[] {
  const current = studioNow(now);
  return slotsForDay(date).filter((slot) => `${date} ${slot}` > current && !taken.includes(slot));
}

export const isBookableDay = (date: string, now: Date = new Date()) => freeSlots(date, [], now).length > 0;
