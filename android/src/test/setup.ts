import "@testing-library/jest-dom";
import i18n, { i18nReady } from "@/i18n/config";
import en from "@/i18n/locales/en.json";
import de from "@/i18n/locales/de.json";
import pl from "@/i18n/locales/pl.json";
import nl from "@/i18n/locales/nl.json";

// The app loads one language on demand; tests switch languages synchronously,
// so give them all four up front.
await i18nReady;
for (const [language, texts] of Object.entries({ en, de, pl, nl })) {
  i18n.addResourceBundle(language, "translation", texts, true, true);
}

Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => {},
  }),
});

// jsdom lacks scrollIntoView
if (!(Element.prototype as any).scrollIntoView) {
  (Element.prototype as any).scrollIntoView = () => {};
}
