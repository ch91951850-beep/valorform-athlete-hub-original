import { useTranslation } from "react-i18next";
import { useState, useEffect, useCallback } from "react";

interface ExchangeRates {
  EUR: number;
  PLN: number;
  GBP: number;
}

// Cache exchange rates globally to avoid refetching
let cachedRates: ExchangeRates | null = null;
let lastFetchTime: number = 0;
const CACHE_DURATION = 3600000; // 1 hour in milliseconds

export const useCurrencyFormat = () => {
  const { t, i18n } = useTranslation();
  const [exchangeRates, setExchangeRates] = useState<ExchangeRates>(
    cachedRates || { EUR: 1.18, PLN: 5.05, GBP: 1 } // Default fallback rates
  );
  const [isLoading, setIsLoading] = useState(!cachedRates);

  useEffect(() => {
    const fetchRates = async () => {
      // Check if we have cached rates that are still valid
      if (cachedRates && Date.now() - lastFetchTime < CACHE_DURATION) {
        setExchangeRates(cachedRates);
        setIsLoading(false);
        return;
      }

      try {
        // Using Exchange Rate API (free tier, no API key required for basic usage)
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
        };

        cachedRates = rates;
        lastFetchTime = Date.now();
        setExchangeRates(rates);
      } catch (error) {
        console.error("Error fetching exchange rates:", error);
        // Keep using fallback rates if fetch fails
      } finally {
        setIsLoading(false);
      }
    };

    fetchRates();
  }, []);

  const getCurrencyCode = useCallback((): string => {
    return t("currency.code") || "GBP";
  }, [t]);

  const getCurrencySymbol = useCallback((): string => {
    return t("currency.symbol") || "£";
  }, [t]);

  const getExchangeRate = useCallback((): number => {
    const currencyCode = getCurrencyCode();
    switch (currencyCode) {
      case "EUR":
        return exchangeRates.EUR;
      case "PLN":
        return exchangeRates.PLN;
      case "GBP":
      default:
        return 1;
    }
  }, [getCurrencyCode, exchangeRates]);

  /**
   * Converts a GBP price to the current locale's currency
   * @param gbpAmount - Amount in GBP (number or string like \"£65\" or \"65\")
   * @returns Formatted price string with correct currency symbol
   */
  const formatPrice = useCallback((gbpAmount: number | string): string => {
    const symbol = getCurrencySymbol();
    const rate = getExchangeRate();
    
    // Parse the amount if it's a string (e.g., \"£65\" or \"65\")
    let numericAmount: number;
    if (typeof gbpAmount === "string") {
      // Remove currency symbols and commas, then parse
      const cleanedAmount = gbpAmount.replace(/[£€zł,\s]/g, "");
      numericAmount = parseFloat(cleanedAmount);
    } else {
      numericAmount = gbpAmount;
    }

    if (isNaN(numericAmount)) {
      return `${symbol}0`;
    }

    // Convert to target currency
    const convertedAmount = numericAmount * rate;
    
    // Format with locale-appropriate formatting
    const currencyCode = getCurrencyCode();
    
    // Round to nearest whole number for cleaner display
    const roundedAmount = Math.round(convertedAmount);
    
    // Format with thousands separator
    const formattedNumber = roundedAmount.toLocaleString(
      currencyCode === "PLN" ? "pl-PL" : currencyCode === "EUR" ? "de-DE" : "en-GB"
    );
    
    // Polish złoty and Euro traditionally go after the number
    if (currencyCode === "PLN" || currencyCode === "EUR") {
      return `${formattedNumber} ${symbol}`;
    }
    
    return `${symbol}${formattedNumber}`;
  }, [getCurrencySymbol, getExchangeRate, getCurrencyCode]);

  /**
   * Format a price per unit (e.g., "/month", "/session")
   */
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
