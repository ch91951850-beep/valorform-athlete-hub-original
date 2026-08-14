import { useState } from "react";
import { useTranslation } from "react-i18next";
import flagEn from "@/assets/flags/flag-en.webp";
import flagDe from "@/assets/flags/flag-de.webp";
import flagPl from "@/assets/flags/flag-pl.webp";
import flagNl from "@/assets/flags/flag-nl.webp";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { splitLocalePath } from "@/lib/locale";

type Language = "en" | "de" | "pl" | "nl";

const languages = [
  { code: "en" as Language, name: "English", flag: flagEn },
  { code: "de" as Language, name: "Deutsch", flag: flagDe },
  { code: "pl" as Language, name: "Polski", flag: flagPl },
  { code: "nl" as Language, name: "Nederlands", flag: flagNl },
];

export const LanguageSwitcher = () => {
  const { i18n } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);

  const handleLanguageChange = (lang: Language) => {
    i18n.changeLanguage(lang);
    try {
      window.localStorage.setItem("i18nextLng", lang);
    } catch {
      /* storage blocked — i18next keeps the choice in memory */
    }
    setIsOpen(false);

    // Deep-link safe: keep the current page and swap only the locale prefix,
    // e.g. /de/services/nutrition → /pl/services/nutrition.
    const { path } = splitLocalePath(window.location.pathname);
    const target = `/${lang}${path === "/" ? "" : path}${window.location.search}${window.location.hash}`;
    if (target !== window.location.pathname + window.location.search + window.location.hash) {
      window.location.assign(target);
    }
  };

  const currentLang = languages.find((l) => l.code === i18n.language) || languages[0];

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative h-10 w-10 p-0 hover:bg-primary/10"
          aria-label="Select language"
        >
          <img
            src={currentLang?.flag}
            alt={currentLang?.name}
            className="h-6 w-6 rounded-full object-cover shadow-sm"
          />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-2" align="end">
        <div className="grid grid-cols-2 gap-2">
          {/* Top-left: English, Top-right: Polish */}
          <button
            onClick={() => handleLanguageChange("en")}
            className={`flex items-center justify-center p-2 rounded-lg transition-all hover:bg-primary/10 ${
              i18n.language === "en" ? "ring-2 ring-primary bg-primary/5" : ""
            }`}
            aria-label="English"
          >
            <img
              src={flagEn}
              alt="English"
              className="h-5 w-5 md:h-6 md:w-6 rounded-full object-cover shadow-sm"
            />
          </button>
          <button
            onClick={() => handleLanguageChange("pl")}
            className={`flex items-center justify-center p-2 rounded-lg transition-all hover:bg-primary/10 ${
              i18n.language === "pl" ? "ring-2 ring-primary bg-primary/5" : ""
            }`}
            aria-label="Polski"
          >
            <img
              src={flagPl}
              alt="Polish"
              className="h-5 w-5 md:h-6 md:w-6 rounded-full object-cover shadow-sm"
            />
          </button>
          {/* Bottom-left: German, Bottom-right: Dutch */}
          <button
            onClick={() => handleLanguageChange("de")}
            className={`flex items-center justify-center p-2 rounded-lg transition-all hover:bg-primary/10 ${
              i18n.language === "de" ? "ring-2 ring-primary bg-primary/5" : ""
            }`}
            aria-label="Deutsch"
          >
            <img
              src={flagDe}
              alt="German"
              className="h-5 w-5 md:h-6 md:w-6 rounded-full object-cover shadow-sm"
            />
          </button>
          <button
            onClick={() => handleLanguageChange("nl")}
            className={`flex items-center justify-center p-2 rounded-lg transition-all hover:bg-primary/10 ${
              i18n.language === "nl" ? "ring-2 ring-primary bg-primary/5" : ""
            }`}
            aria-label="Nederlands"
          >
            <img
              src={flagNl}
              alt="Dutch"
              className="h-5 w-5 md:h-6 md:w-6 rounded-full object-cover shadow-sm"
            />
          </button>
        </div>
      </PopoverContent>
    </Popover>
  );
};
