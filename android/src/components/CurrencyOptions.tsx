import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import flagSprite from "@/assets/flags/currency-flags.webp";
import {
  ALL_CURRENCIES,
  FLAG_SPRITE,
  LOCALE_CURRENCY_CODES,
  currencyInfo,
  currencyName,
  type CurrencyInfo,
} from "@/lib/currencies";

/** Small flag of the country (or union) that uses the currency. */
export const CurrencyFlag = ({ currency }: { currency: CurrencyInfo }) => {
  const { cellW, cellH, cols, rows } = FLAG_SPRITE;
  const x = (currency.flagIndex % cols) * cellW;
  const y = Math.floor(currency.flagIndex / cols) * cellH;
  return (
    <span
      aria-hidden="true"
      data-flag={currency.code}
      className="inline-block shrink-0 rounded-[2px] shadow-sm ring-1 ring-border/60"
      style={{
        width: cellW,
        height: cellH,
        backgroundImage: `url(${flagSprite})`,
        backgroundSize: `${cols * cellW}px ${rows * cellH}px`,
        backgroundPosition: `-${x}px -${y}px`,
      }}
    />
  );
};

const fold = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

interface Props {
  /** Language whose short list is shown first (en, de, pl, nl). */
  lang: string;
  selected?: string | null;
  onSelect: (code: string) => void;
}

/**
 * Currency choice: the language's usual currencies first, then an
 * "Other currency" button that opens every official currency.
 */
export const CurrencyOptions = ({ lang, selected, onSelect }: Props) => {
  const { t } = useTranslation();
  const [showAll, setShowAll] = useState(false);
  const [query, setQuery] = useState("");

  const shortList = useMemo(() => {
    const codes = [...(LOCALE_CURRENCY_CODES[lang] || [])];
    if (selected && !codes.includes(selected)) codes.push(selected);
    return codes.map(currencyInfo).filter(Boolean) as CurrencyInfo[];
  }, [lang, selected]);

  const named = useMemo(
    () => (showAll ? ALL_CURRENCIES.map((c) => ({ c, name: currencyName(c.code, lang) })) : []),
    [showAll, lang],
  );
  const matches = useMemo(() => {
    const q = fold(query.trim());
    if (!q) return named;
    return named.filter(({ c, name }) => fold(c.code).includes(q) || fold(name).includes(q) || c.symbol.toLowerCase().includes(q));
  }, [named, query]);

  const row = (c: CurrencyInfo, name?: string) => (
    <button
      key={c.code}
      type="button"
      onClick={() => onSelect(c.code)}
      aria-label={name ? `${c.code} – ${name}` : c.code}
      aria-pressed={selected === c.code}
      className={`flex w-full items-center gap-2 px-3 py-2 rounded-lg text-left transition-all hover:bg-primary/10 text-sm font-medium ${
        selected === c.code ? "ring-2 ring-inset ring-primary bg-primary/5 text-primary" : "text-foreground"
      }`}
    >
      <span className="w-11 shrink-0 font-bold text-[15px] leading-tight whitespace-nowrap overflow-hidden" dir="auto">{c.symbol}</span>
      <span className="shrink-0">{c.code}</span>
      {name && <span className="min-w-0 flex-1 truncate text-xs font-normal text-muted-foreground">{name}</span>}
      <span className={name ? "" : "ml-auto pl-2"}><CurrencyFlag currency={c} /></span>
    </button>
  );

  if (showAll) {
    return (
      <div className="flex flex-col gap-1 w-[17rem] max-w-[calc(100vw-2rem)]">
        <button
          type="button"
          onClick={() => { setShowAll(false); setQuery(""); }}
          className="flex items-center gap-1 px-2 pb-1 text-xs text-muted-foreground hover:text-foreground"
        >
          <ChevronLeft className="h-3 w-3" /> {t("currency.other")}
        </button>
        <label className="flex items-center gap-2 rounded-lg border border-border px-2">
          <Search className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("currency.search")}
            aria-label={t("currency.search")}
            className="h-9 w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
        </label>
        <div className="max-h-64 overflow-y-auto overscroll-contain flex flex-col gap-0.5 pr-1" data-testid="all-currencies">
          {matches.map(({ c, name }) => row(c, name))}
          {matches.length === 0 && <p className="px-3 py-4 text-sm text-muted-foreground">{t("currency.noMatch")}</p>}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-1 min-w-[11rem]">
      {shortList.map((c) => row(c))}
      <button
        type="button"
        onClick={() => setShowAll(true)}
        className="flex items-center justify-between gap-2 px-3 py-2 mt-1 rounded-lg border border-border text-sm font-medium text-foreground transition-all hover:bg-primary/10"
      >
        {t("currency.other")}
        <ChevronRight className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
};
