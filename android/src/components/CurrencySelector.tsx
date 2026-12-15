import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { CurrencyOptions } from "@/components/CurrencyOptions";
import {
  LOCALE_CURRENCY_CODES,
  currencyInfo,
  getCurrencyOverride,
  getLocaleKey,
  setCurrencyOverride,
} from "@/lib/currencies";

export { getCurrencyOverride, getLocaleKey, setCurrencyOverride };
export type CurrencyOverride = string;

export const CurrencySelector = () => {
  const { t, i18n } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const localeKey = getLocaleKey(i18n.language);
  const fallback = (localeKey && LOCALE_CURRENCY_CODES[localeKey][0]) || "EUR";
  const [selected, setSelected] = useState<string>(getCurrencyOverride(i18n.language) || fallback);

  useEffect(() => {
    const sync = () => setSelected(getCurrencyOverride(i18n.language) || fallback);
    sync();
    window.addEventListener("currency-change", sync);
    return () => window.removeEventListener("currency-change", sync);
  }, [i18n.language, fallback]);

  if (!localeKey) return null;

  const handleSelect = (code: string) => {
    setSelected(code);
    setCurrencyOverride(i18n.language, code);
    setIsOpen(false);
    window.dispatchEvent(new Event("currency-change"));
  };

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="text-primary hover:text-primary/80 font-bold text-sm px-2"
          aria-label={t("currency.select")}
        >
          {currencyInfo(selected)?.symbol ?? selected}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-2" align="end">
        {isOpen && <CurrencyOptions lang={localeKey} selected={selected} onSelect={handleSelect} />}
      </PopoverContent>
    </Popover>
  );
};
