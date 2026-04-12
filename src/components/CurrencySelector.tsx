import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";

const CURRENCY_KEY = "preferred_currency_en";

export type CurrencyOverride = "GBP" | "USD";

export const getCurrencyOverride = (): CurrencyOverride | null => {
  const stored = localStorage.getItem(CURRENCY_KEY);
  if (stored === "USD" || stored === "GBP") return stored;
  return null;
};

export const setCurrencyOverride = (currency: CurrencyOverride) => {
  localStorage.setItem(CURRENCY_KEY, currency);
};

const currencies: { code: CurrencyOverride; symbol: string; label: string }[] = [
  { code: "GBP", symbol: "£", label: "GBP (£)" },
  { code: "USD", symbol: "$", label: "USD ($)" },
];

export const CurrencySelector = () => {
  const { i18n } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [selected, setSelected] = useState<CurrencyOverride>(
    getCurrencyOverride() || "GBP"
  );

  // Only show for English language
  if (!i18n.language?.startsWith("en")) return null;

  const handleSelect = (code: CurrencyOverride) => {
    setSelected(code);
    setCurrencyOverride(code);
    setIsOpen(false);
    // Trigger re-render across the app
    window.dispatchEvent(new Event("currency-change"));
  };

  const current = currencies.find((c) => c.code === selected) || currencies[0];

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="text-primary hover:text-primary/80 font-bold text-sm px-2"
          aria-label="Select currency"
        >
          {current.symbol}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-2" align="end">
        <div className="flex flex-col gap-1">
          {currencies.map((c) => (
            <button
              key={c.code}
              onClick={() => handleSelect(c.code)}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-all hover:bg-primary/10 text-sm font-medium ${
                selected === c.code
                  ? "ring-2 ring-primary bg-primary/5 text-primary"
                  : "text-foreground"
              }`}
            >
              <span className="font-bold text-base">{c.symbol}</span>
              <span>{c.label}</span>
            </button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
};
