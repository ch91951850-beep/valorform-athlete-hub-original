import { useTranslation } from "react-i18next";
import { useState, useEffect, useCallback } from "react";
import { FALLBACK_RATES, currencyInfo, formatCurrencyAmount, getCurrencyOverride, isKnownCurrency } from "@/lib/currencies";

type ExchangeRates = Record<string, number>;

// Live rates come from our own backend function (refreshed once a day there) and are
// requested only when a page actually shows a price in a currency other than the euro.
const RATES_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/exchange-rates`;
const STORAGE_KEY = "valorform_rates_v1";
const DAY_MS = 24 * 60 * 60 * 1000;

let cachedRates: ExchangeRates | null = null;
let inflight: Promise<void> | null = null;
const listeners = new Set<() => void>();

export function mergeRates(live: unknown): ExchangeRates {
  // Every listed currency keeps its fallback unless the live value is usable.
  const rates: ExchangeRates = { ...FALLBACK_RATES };
  for (const [code, value] of Object.entries((live as Record<string, unknown>) ?? {})) {
    if (isKnownCurrency(code) && typeof value === "number" && Number.isFinite(value) && value > 0) rates[code] = value;
  }
  rates.EUR = 1;
  return rates;
}

function readStoredRates(): ExchangeRates | null {
  try {
    const stored = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || "null");
    if (stored && typeof stored.at === "number" && Date.now() - stored.at < DAY_MS) return mergeRates(stored.rates);
  } catch { /* storage unavailable or damaged: fetch instead */ }
  return null;
}

/** Starts one rates request per visit, at most once a day per browser. Safe to call repeatedly. */
export function requestRates(): void {
  if (typeof window === "undefined" || cachedRates || inflight) return;
  const stored = readStoredRates();
  if (stored) {
    cachedRates = stored;
    queueMicrotask(() => listeners.forEach((notify) => notify()));
    return;
  }
  inflight = fetch(RATES_URL)
    .then((response) => {
      if (!response.ok) throw new Error(`rates ${response.status}`);
      return response.json();
    })
    .then((data) => {
      cachedRates = mergeRates(data?.rates);
      try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ at: Date.now(), rates: data?.rates })); } catch { /* storage unavailable */ }
      listeners.forEach((notify) => notify());
    })
    .catch((error) => {
      // Built-in rates stay in use; try again on the next visit.
      console.warn("Exchange rates unavailable, using built-in rates.", error);
    });
}

export const useCurrencyFormat = () => {
  const { t, i18n } = useTranslation();
  const [exchangeRates, setExchangeRates] = useState<ExchangeRates>(
    cachedRates || FALLBACK_RATES
  );
  const [isLoading, setIsLoading] = useState(false);
  const [currencyOverride, setCurrencyOverride] = useState<string | null>(
    getCurrencyOverride(i18n.language)
  );

  useEffect(() => {
    const handler = () => {
      setCurrencyOverride(getCurrencyOverride(i18n.language));
    };
    window.addEventListener("currency-change", handler);
    return () => window.removeEventListener("currency-change", handler);
  }, [i18n.language]);

  useEffect(() => {
    setCurrencyOverride(getCurrencyOverride(i18n.language));
  }, [i18n.language]);

  useEffect(() => {
    const update = () => {
      if (cachedRates) setExchangeRates(cachedRates);
      setIsLoading(false);
    };
    listeners.add(update);
    update();
    return () => { listeners.delete(update); };
  }, []);

  const getCurrencyCode = useCallback((): string => {
    if (currencyOverride) return currencyOverride;
    return t("currency.code") || "EUR";
  }, [t, currencyOverride]);

  const getCurrencySymbol = useCallback((): string => {
    const code = getCurrencyCode();
    return currencyInfo(code)?.symbol ?? "€";
  }, [getCurrencyCode]);

  const getExchangeRate = useCallback((): number => {
    const code = getCurrencyCode();
    if (code !== "EUR") requestRates();
    return exchangeRates[code] ?? FALLBACK_RATES[code] ?? 1;
  }, [getCurrencyCode, exchangeRates]);

  // NOTE: All hardcoded component prices are now treated as EUR (base currency).
  const formatPrice = useCallback((eurAmount: number | string): string => {
    const symbol = getCurrencySymbol();
    const rate = getExchangeRate();

    let numericAmount: number;
    if (typeof eurAmount === "string") {
      const cleaned = eurAmount.replace(/[£€$zł,\s]|CHF/gi, "");
      numericAmount = parseFloat(cleaned);
    } else {
      numericAmount = eurAmount;
    }

    if (isNaN(numericAmount)) return `${symbol}0`;

    return formatCurrencyAmount(numericAmount * rate, getCurrencyCode(), i18n.language);
  }, [getCurrencySymbol, getExchangeRate, getCurrencyCode, i18n.language]);

  const formatPricePerUnit = useCallback((eurAmount: number | string, unitKey: string): string => {
    const price = formatPrice(eurAmount);
    const unit = t(unitKey) || unitKey;
    return `${price}${unit}`;
  }, [formatPrice, t]);

  return {
    formatPrice,
    formatPricePerUnit,
    getCurrencySymbol,
    getCurrencyCode,
    getExchangeRate,
    exchangeRates,
    isLoading,
  };
};
