import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

import en from './locales/en.json';
import de from './locales/de.json';
import pl from './locales/pl.json';
import nl from './locales/nl.json';

// Supported languages
const supportedLanguages = ['en', 'de', 'pl', 'nl'];

// Lock locale from ?lng= query param BEFORE init so bookmarkable URLs work.
if (typeof window !== 'undefined') {
  try {
    const qp = new URLSearchParams(window.location.search).get('lng');
    if (qp && supportedLanguages.includes(qp)) {
      window.localStorage.setItem('i18nextLng', qp);
      const url = new URL(window.location.href);
      url.searchParams.delete('lng');
      window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`);
    }
  } catch { /* ignore */ }
}

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: en },
      de: { translation: de },
      pl: { translation: pl },
      nl: { translation: nl },
    },
    fallbackLng: 'en',
    supportedLngs: supportedLanguages,
    interpolation: {
      escapeValue: false,
    },
    detection: {
      // querystring first so ?lng=de|nl|pl locks the locale on load
      order: ['querystring', 'localStorage', 'navigator', 'htmlTag'],
      lookupQuerystring: 'lng',
      caches: ['localStorage'],
      lookupLocalStorage: 'i18nextLng',
    },
    load: 'languageOnly', // Load 'de' instead of 'de-DE'
  });

// Keep <html lang> in sync so CSS `hyphens: auto` uses the right dictionary
// (critical for long German compound words like "Sporternährung").
if (typeof document !== 'undefined') {
  const applyLang = (lng: string) => {
    const base = (lng || 'en').split('-')[0];
    document.documentElement.setAttribute('lang', base);
  };
  applyLang(i18n.language);
  i18n.on('languageChanged', applyLang);
}

export default i18n;

