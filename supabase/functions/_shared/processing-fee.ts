// Stripe processing-fee pass-through for the booking checkout. The cart checkout
// (create-payment) carries the same rule in its own file, because its tests
// run that file on its own; booking.test.ts keeps the three numbers equal.
// Uses 2.9% + 30¢ as a conservative baseline that covers EEA card + Klarna +
// most non-domestic card scenarios. The fee is grossed-up so the seller
// receives the original subtotal net of Stripe fees:
//   total = (subtotal + fixed) / (1 - pct)
//   fee   = total - subtotal
// The fee is added as a separate "Payment processing fee" line item so the
// customer sees it broken out at checkout.
import type Stripe from "https://esm.sh/stripe@18.5.0?target=denonext";

const FEE_PCT = 0.029;
const FEE_FIXED_CENTS = 30;
// Orders with a subtotal below this threshold do NOT get the processing fee
// passed to the customer — the seller absorbs the Stripe fee on small orders.
const FEE_MIN_SUBTOTAL_CENTS = 500; // 5.00 EUR

export async function buildProcessingFeeLine(
  stripe: Stripe,
  items: Array<{ priceId: string; quantity?: number }>,
  recurringInterval?: "month" | "year",
): Promise<{ price_data: Stripe.Checkout.SessionCreateParams.LineItem.PriceData; quantity: number } | null> {
  if (!items.length) return null;
  let subtotal = 0;
  let currency = "eur";
  for (const it of items) {
    const price = await stripe.prices.retrieve(it.priceId);
    if (!price.unit_amount) continue;
    subtotal += price.unit_amount * (it.quantity || 1);
    currency = price.currency || currency;
  }
  if (subtotal <= 0) return null;
  if (subtotal < FEE_MIN_SUBTOTAL_CENTS) return null;
  const total = (subtotal + FEE_FIXED_CENTS) / (1 - FEE_PCT);
  const fee = Math.max(1, Math.ceil(total - subtotal));
  return {
    price_data: {
      currency,
      unit_amount: fee,
      product_data: {
        name: "Payment processing fee",
        description: "Covers card / wallet processing charges (2.9% + 0.30)",
      },
      ...(recurringInterval ? { recurring: { interval: recurringInterval } } : {}),
    },
    quantity: 1,
  };
}

// Every card payment asks the card's bank to confirm the cardholder (3D Secure)
// whenever the card supports it, so invented or stolen numbers are refused.
export const CARD_VERIFICATION = { card: { request_three_d_secure: "any" as const } };
