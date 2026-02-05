import { useTranslation } from "react-i18next";

export const useCurrencyFormat = () => {
  const { t } = useTranslation();

  const formatPrice = (amount: string | number): string => {
    const symbol = t("currency.symbol");
    const numAmount = typeof amount === "string" ? amount : amount.toString();
    return `${symbol}${numAmount}`;
  };

  const getSymbol = (): string => {
    return t("currency.symbol");
  };

  return { formatPrice, getSymbol };
};
