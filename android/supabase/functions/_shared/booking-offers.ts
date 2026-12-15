// What can be booked and paid online. Mirrors BOOKING_OFFERS in
// src/lib/booking.ts (bookingOffers.test.ts keeps the two equal); every price
// id is also in price-allowlist.ts.
export interface BookingOffer {
  /** Value stored in session_bookings.session_type. */
  sessionType: string;
  priceId: string;
  /** English name for the payment page, receipt and owner notice. */
  name: string;
}

export const BOOKING_OFFERS: Record<string, BookingOffer> = {
  "evaluation":       { sessionType: "evaluation",        priceId: "price_1TjasLC9xg1C8LDYPJx21cPP", name: "Performance Assessment" },
  "fat-analysis":     { sessionType: "fat_analysis",      priceId: "price_1Tj0FWC9xg1C8LDYQQt6CyoJ", name: "Fat Analysis" },
  "football-solo":    { sessionType: "football_training", priceId: "price_1UmrKrC9xg1C8LDYO2a5n2L3", name: "Football Training – Solo session" },
  "football-dual":    { sessionType: "football_training", priceId: "price_1UmrKwC9xg1C8LDYGt9KeVej", name: "Football Training – Dual session" },
  "football-trio":    { sessionType: "football_training", priceId: "price_1UmrKxC9xg1C8LDYXOqbJML4", name: "Football Training – Trio session" },
  "football-striker": { sessionType: "football_training", priceId: "price_1UmrKyC9xg1C8LDY1t5oaEkE", name: "Football Training – Striker session" },
  "full-body-weight": { sessionType: "full_body_weight",  priceId: "price_1Tj0FVC9xg1C8LDYxEFCksfe", name: "Full Body Weight" },
  "psychology":       { sessionType: "psychology",        priceId: "price_1Tj0FYC9xg1C8LDYhUYB98j8", name: "Psychology Session" },
};

/** A time someone is paying for is held this long (Stripe's shortest checkout lifetime is 30 minutes). */
export const HOLD_MINUTES = 35;
export const CHECKOUT_MINUTES = 31;
