import { CURRENCY_ROWS, FLAG_SPRITE } from "@/data/currencies";

export interface CurrencyInfo {
  code: string;
  symbol: string;
  /** Position of the flag in the sprite (row order of the currency table). */
  flagIndex: number;
  fallbackRate: number;
}

export const ALL_CURRENCIES: CurrencyInfo[] = CURRENCY_ROWS.map(([code, symbol, fallbackRate], flagIndex) => ({
  code,
  symbol,
  flagIndex,
  fallbackRate,
}));

const BY_CODE = new Map(ALL_CURRENCIES.map((c) => [c.code, c]));

export const currencyInfo = (code: string): CurrencyInfo | undefined => BY_CODE.get(code);
export const isKnownCurrency = (code: string | null | undefined): code is string => !!code && BY_CODE.has(code);

/** Fallback rates relative to the EUR base; live rates replace them once fetched. */
export const FALLBACK_RATES: Record<string, number> = Object.fromEntries(
  ALL_CURRENCIES.map((c) => [c.code, c.fallbackRate]),
);

/** The short list offered first in each language; every other currency sits behind "Other currency". */
export const LOCALE_CURRENCY_CODES: Record<string, string[]> = {
  en: ["GBP", "USD"],
  de: ["EUR", "CHF"],
  pl: ["PLN", "EUR"],
  nl: ["EUR", "USD"],
};

const CURRENCY_KEY_PREFIX = "preferred_currency_";

export const getLocaleKey = (lang: string): string => {
  const base = (lang || "en").split("-")[0].toLowerCase();
  return LOCALE_CURRENCY_CODES[base] ? base : "";
};

export const getCurrencyOverride = (lang?: string): string | null => {
  if (typeof window === "undefined") return null;
  const localeKey = getLocaleKey(lang || "");
  if (!localeKey) return null;
  try {
    const stored = window.localStorage.getItem(CURRENCY_KEY_PREFIX + localeKey);
    return isKnownCurrency(stored) ? stored : null;
  } catch {
    return null;
  }
};

export const setCurrencyOverride = (lang: string, currency: string) => {
  const localeKey = getLocaleKey(lang);
  if (!localeKey || !isKnownCurrency(currency)) return;
  try {
    window.localStorage.setItem(CURRENCY_KEY_PREFIX + localeKey, currency);
  } catch {
    /* storage blocked — the choice lasts for this page only */
  }
};

/** Localized currency name ("US Dollar", "US-Dollar", …) from the browser; falls back to the code. */
export const currencyName = (code: string, lang: string): string => {
  try {
    return new Intl.DisplayNames([lang], { type: "currency" }).of(code) || code;
  } catch {
    return code;
  }
};

/** Rounded amount with the currency's symbol, in the placement the site uses. */
export const formatCurrencyAmount = (amount: number, code: string, lang = "en"): string => {
  const symbol = currencyInfo(code)?.symbol ?? code;
  const rounded = Math.round(amount);
  if (code === "PLN") return `${rounded.toLocaleString("pl-PL")} ${symbol}`;
  if (code === "EUR") return `${rounded.toLocaleString("de-DE")} ${symbol}`;
  if (code === "CHF") return `${symbol} ${rounded.toLocaleString("de-CH")}`;
  if (code === "GBP" || code === "USD") return `${symbol}${rounded.toLocaleString("en-GB")}`;
  let formatted: string;
  try {
    formatted = rounded.toLocaleString(lang);
  } catch {
    formatted = rounded.toLocaleString("en-GB");
  }
  // One-character symbols sit tight against the number; longer ones get a non-breaking space.
  return symbol.length === 1 ? `${symbol}${formatted}` : `${symbol}\u00a0${formatted}`;
};

export { FLAG_SPRITE };
