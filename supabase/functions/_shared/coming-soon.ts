/**
 * Server-side mirror of src/lib/comingSoon.ts — Stripe price IDs and item-name
 * patterns that must NEVER be checkoutable, even if a client bypasses the
 * client-side guard. Keep in sync with the frontend list when adding new
 * Coming Soon items.
 */
export const COMING_SOON_NAME_PATTERNS: RegExp[] = [
  /lactate\s*test/i,
  /vo[\s2₂]*max/i,
  /performance\s*diagnostic/i,
  /lactate\s*\+\s*vo[\s2₂]*max/i,
];

export const COMING_SOON_PRICE_IDS: ReadonlySet<string> = new Set<string>([
  // Add specific Stripe price IDs here if Coming Soon items ever get one.
]);

export interface CheckoutItemLike {
  name?: string;
  priceId?: string;
}

export function findComingSoonItems<T extends CheckoutItemLike>(items: T[]): T[] {
  return items.filter((it) => {
    if (it.priceId && COMING_SOON_PRICE_IDS.has(it.priceId)) return true;
    if (it.name && COMING_SOON_NAME_PATTERNS.some((r) => r.test(it.name!))) return true;
    return false;
  });
}
