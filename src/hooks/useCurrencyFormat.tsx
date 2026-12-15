import { useTranslation } from "react-i18next";
import { useState, useEffect, useCallback } from "react";
import { FALLBACK_RATES, currencyInfo, formatCurrencyAmount, getCurrencyOverride, isKnownCurrency } from "@/lib/currencies";

type ExchangeRates = Record<string, number>;

// Cache exchange rates globally to avoid refetching
let cachedRates: ExchangeRates | null = null;
let lastFetchTime: number = 0;
const CACHE_DURATION = 3600000; // 1 hour

export const useCurrencyFormat = () => {
  const { t, i18n } = useTranslation();
  const [exchangeRates, setExchangeRates] = useState<ExchangeRates>(
    cachedRates || FALLBACK_RATES
  );
  const [isLoading, setIsLoading] = useState(!cachedRates);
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
    const fetchRates = async () => {
      if (cachedRates && Date.now() - lastFetchTime < CACHE_DURATION) {
        setExchangeRates(cachedRates);
        setIsLoading(false);
        return;
      }

      try {
        const response = await fetch(
          "https://api.exchangerate-api.com/v4/latest/EUR"
        );
        if (!response.ok) throw new Error("Failed to fetch exchange rates");
        const data = await response.json();
        // Every listed currency keeps its fallback unless the live value is usable.
        const rates: ExchangeRates = { ...FALLBACK_RATES };
        for (const [code, value] of Object.entries(data?.rates ?? {})) {
          if (isKnownCurrency(code) && typeof value === "number" && Number.isFinite(value) && value > 0) rates[code] = value;
        }
        rates.EUR = 1;
        cachedRates = rates;
        lastFetchTime = Date.now();
        setExchangeRates(rates);
      } catch (error) {
        console.error("Error fetching exchange rates:", error);
      } finally {
        setIsLoading(false);
      }
    };

    // Defer the network request out of the critical path — fallback rates
    // render immediately, and live rates hydrate once the browser is idle.
    // This removes exchangerate-api.com from the LCP dependency tree.
    const w = window as unknown as {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    let idleId: number | undefined;
    let timeoutId: number | undefined;
    if (w.requestIdleCallback) {
      idleId = w.requestIdleCallback(() => { void fetchRates(); }, { timeout: 3000 });
    } else {
      timeoutId = window.setTimeout(() => { void fetchRates(); }, 1500);
    }
    return () => {
      if (idleId !== undefined && w.cancelIdleCallback) w.cancelIdleCallback(idleId);
      if (timeoutId !== undefined) window.clearTimeout(timeoutId);
    };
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
