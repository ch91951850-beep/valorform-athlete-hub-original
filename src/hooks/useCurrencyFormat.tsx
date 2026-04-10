import { useTranslation } from "react-i18next";
import { useState, useEffect, useCallback } from "react";
import { getCurrencyOverride } from "@/components/CurrencySelector";

interface ExchangeRates {
  EUR: number;
  PLN: number;
  GBP: number;
  USD: number;
}

// Cache exchange rates globally to avoid refetching
let cachedRates: ExchangeRates | null = null;
let lastFetchTime: number = 0;
const CACHE_DURATION = 3600000; // 1 hour in milliseconds

export const useCurrencyFormat = () => {
  const { t, i18n } = useTranslation();
  const [exchangeRates, setExchangeRates] = useState<ExchangeRates>(
    cachedRates || { EUR: 1.18, PLN: 5.05, GBP: 1, USD: 1.27 }
  );
  const [isLoading, setIsLoading] = useState(!cachedRates);
  const [currencyOverride, setCurrencyOverride] = useState<string | null>(
    i18n.language === "en" ? getCurrencyOverride() : null
  );

  // Listen for currency-change events
  useEffect(() => {
    const handler = () => {
      setCurrencyOverride(getCurrencyOverride());
    };
    window.addEventListener("currency-change", handler);
    return () => window.removeEventListener("currency-change", handler);
  }, []);

  // Reset override when language changes away from English
  useEffect(() => {
    if (i18n.language !== "en") {
      setCurrencyOverride(null);
    } else {
      setCurrencyOverride(getCurrencyOverride());
    }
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
          "https://api.exchangerate-api.com/v4/latest/GBP"
        );
        
        if (!response.ok) {
          throw new Error("Failed to fetch exchange rates");
        }

        const data = await response.json();
        
        const rates: ExchangeRates = {
          EUR: data.rates.EUR || 1.18,
          PLN: data.rates.PLN || 5.05,
          GBP: 1,
          USD: data.rates.USD || 1.27,
        };

        cachedRates = rates;
        lastFetchTime = Date.now();
        setExchangeRates(rates);
      } catch (error) {
        console.error("Error fetching exchange rates:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchRates();
  }, []);

  const getCurrencyCode = useCallback((): string => {
    // If English user has selected USD override, use it
    if (currencyOverride === "USD") return "USD";
    return t("currency.code") || "GBP";
  }, [t, currencyOverride]);

  const getCurrencySymbol = useCallback((): string => {
    if (currencyOverride === "USD") return "$";
    return t("currency.symbol") || "£";
  }, [t, currencyOverride]);

  const getExchangeRate = useCallback((): number => {
    const currencyCode = getCurrencyCode();
    switch (currencyCode) {
      case "EUR":
        return exchangeRates.EUR;
      case "PLN":
        return exchangeRates.PLN;
      case "USD":
        return exchangeRates.USD;
      case "GBP":
      default:
        return 1;
    }
  }, [getCurrencyCode, exchangeRates]);

  const formatPrice = useCallback((gbpAmount: number | string): string => {
    const symbol = getCurrencySymbol();
    const rate = getExchangeRate();
    
    let numericAmount: number;
    if (typeof gbpAmount === "string") {
      const cleanedAmount = gbpAmount.replace(/[£€$zł,\s]/g, "");
      numericAmount = parseFloat(cleanedAmount);
    } else {
      numericAmount = gbpAmount;
    }

    if (isNaN(numericAmount)) {
      return `${symbol}0`;
    }

    const convertedAmount = numericAmount * rate;
    const currencyCode = getCurrencyCode();
    const roundedAmount = Math.round(convertedAmount);
    
    const formattedNumber = roundedAmount.toLocaleString(
      currencyCode === "PLN" ? "pl-PL" : currencyCode === "EUR" ? "de-DE" : "en-GB"
    );
    
    // Polish złoty and Euro go after the number
    if (currencyCode === "PLN" || currencyCode === "EUR") {
      return `${formattedNumber} ${symbol}`;
    }
    
    return `${symbol}${formattedNumber}`;
  }, [getCurrencySymbol, getExchangeRate, getCurrencyCode]);

  const formatPricePerUnit = useCallback((gbpAmount: number | string, unitKey: string): string => {
    const price = formatPrice(gbpAmount);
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
