import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

// Each language is its own file, fetched on demand: a visitor downloads only
// the language they read, not all four.
const loaders = import.meta.glob<{ default: Record<string, unknown> }>('./locales/*.json');

// Supported languages
const supportedLanguages = ['en', 'de', 'pl', 'nl'];

// Lock locale from the URL BEFORE init.
// 1) /en, /de, /pl, /nl path prefixes (canonical, indexable localized routes)
// 2) legacy ?lng= query param (kept working for old bookmarks/links)
if (typeof window !== 'undefined') {
  try {
    const prefix = /^\/([a-z]{2})(\/|$)/i.exec(window.location.pathname)?.[1]?.toLowerCase();
    if (prefix && supportedLanguages.includes(prefix)) {
      window.localStorage.setItem('i18nextLng', prefix);
    }

    const qp = new URLSearchParams(window.location.search).get('lng');
    if (qp && supportedLanguages.includes(qp)) {
      const url = new URL(window.location.href);
      url.searchParams.delete('lng');
      const rest = /^\/([a-z]{2})(\/|$)/i.test(url.pathname) &&
        supportedLanguages.includes(url.pathname.split('/')[1])
        ? '/' + url.pathname.split('/').slice(2).join('/')
        : url.pathname;
      window.localStorage.setItem('i18nextLng', qp);
      // Redirect legacy ?lng= links to the clean localized path.
      window.location.replace(`/${qp}${rest === '/' ? '' : rest}${url.search}${url.hash}`);
    }
  } catch { /* ignore */ }
}

/** Language to start in: URL prefix, then saved choice, then browser, then English. */
function initialLanguage(): string {
  if (typeof window === 'undefined') return 'en';
  const pick = (value: string | null | undefined) => {
    const base = (value || '').toLowerCase().split('-')[0];
    return supportedLanguages.includes(base) ? base : null;
  };
  const prefix = pick(/^\/([a-z]{2})(\/|$)/i.exec(window.location.pathname)?.[1]);
  if (prefix) return prefix;
  let stored: string | null = null;
  try { stored = window.localStorage.getItem('i18nextLng'); } catch { /* storage unavailable */ }
  const browser = (navigator.languages ?? [navigator.language]).map(pick).find(Boolean);
  return pick(stored) ?? browser ?? 'en';
}

/** Resolves once the starting language's texts are loaded; render after it. */
export const i18nReady = i18n
  .use({
    type: 'backend' as const,
    init() { /* no options */ },
    read(language: string, _namespace: string, callback: (error: unknown, data: unknown) => void) {
      const load = loaders[`./locales/${language}.json`];
      if (!load) { callback(new Error(`No texts for language ${language}`), null); return; }
      load().then((module) => callback(null, module.default), (error) => callback(error, null));
    },
  })
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    lng: initialLanguage(),
    // No fallback language: every language carries every key (i18n-parity
    // test), and a fallback would make each visitor download English as well.
    fallbackLng: false,
    supportedLngs: supportedLanguages,
    interpolation: {
      escapeValue: false,
    },
    detection: {
      order: ['localStorage', 'navigator', 'htmlTag'],
      caches: ['localStorage'],
      lookupLocalStorage: 'i18nextLng',
    },
    load: 'languageOnly', // Load 'de' instead of 'de-DE'
    react: { useSuspense: false },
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

