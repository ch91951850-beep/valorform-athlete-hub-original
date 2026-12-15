import { useEffect } from "react";
import logo from "@/assets/logo-96.webp";
import { preferredLocale, SITE_URL, type SupportedLocale } from "@/lib/locale";

const TITLE = "Valorform – Sprache wählen | Choose your language";
const DESCRIPTION = "Valorform, performance training and testing in Haar near Munich. Choose English, Deutsch, Polski or Nederlands.";

export const LANGUAGE_CHOICES: Array<{ locale: SupportedLocale; name: string; line: string }> = [
  { locale: "en", name: "English", line: "Football training and performance testing near Munich" },
  { locale: "de", name: "Deutsch", line: "Fußballtraining und Leistungsdiagnostik bei München" },
  { locale: "pl", name: "Polski", line: "Trening piłkarski i diagnostyka sportowa pod Monachium" },
  { locale: "nl", name: "Nederlands", line: "Voetbaltraining en prestatiediagnostiek bij München" },
];

function setHead(selector: string, create: () => HTMLElement, apply: (node: HTMLElement) => void) {
  let node = document.head.querySelector<HTMLElement>(selector);
  if (!node) {
    node = create();
    document.head.appendChild(node);
  }
  apply(node);
}

/**
 * The bare address (valorform.com/) is a normal page that lets the visitor pick
 * a language. Nothing forwards automatically; the browser's language is only
 * listed first.
 */
export default function LanguageChooser() {
  const suggested = typeof navigator === "undefined" ? "en" : preferredLocale(null, navigator.languages ?? [navigator.language]);
  const choices = [...LANGUAGE_CHOICES].sort((a, b) => Number(b.locale === suggested) - Number(a.locale === suggested));

  useEffect(() => {
    document.title = TITLE;
    document.documentElement.lang = "en";
    setHead('meta[name="description"]', () => Object.assign(document.createElement("meta"), { name: "description" }), (n) => n.setAttribute("content", DESCRIPTION));
    setHead('link[rel="canonical"]', () => Object.assign(document.createElement("link"), { rel: "canonical" }), (n) => n.setAttribute("href", `${SITE_URL}/`));
    setHead('meta[property="og:url"]', () => { const m = document.createElement("meta"); m.setAttribute("property", "og:url"); return m; }, (n) => n.setAttribute("content", `${SITE_URL}/`));
    setHead('meta[property="og:title"]', () => { const m = document.createElement("meta"); m.setAttribute("property", "og:title"); return m; }, (n) => n.setAttribute("content", TITLE));
    // The chooser is not a language version itself; the language homepages list each other.
    document.head.querySelectorAll('link[rel="alternate"][hreflang]').forEach((n) => n.remove());
  }, []);

  return (
    <main id="main-content" className="min-h-screen bg-background flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-xl text-center">
        <img src={logo} alt="Valorform" width={96} height={96} className="mx-auto mb-6 h-24 w-24 object-contain mix-blend-lighten" />
        <h1 className="text-4xl font-bold text-foreground mb-3">Valorform</h1>
        <p className="text-muted-foreground mb-8" lang="en">Choose your language · <span lang="de">Sprache wählen</span> · <span lang="pl">Wybierz język</span> · <span lang="nl">Kies je taal</span></p>
        <nav aria-label="Language" className="grid gap-3 sm:grid-cols-2">
          {choices.map(({ locale, name, line }) => (
            <a
              key={locale}
              href={`/${locale}/`}
              hrefLang={locale}
              lang={locale}
              className="rounded-xl border border-border bg-card p-5 text-left hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-colors"
            >
              <span className="block text-xl font-semibold text-foreground">{name}</span>
              <span className="block text-sm text-muted-foreground mt-1">{line}</span>
            </a>
          ))}
        </nav>
        <p className="text-sm text-muted-foreground mt-8">Adalbert-Stifter-Str. 13, 85540 Haar-Ottendichl · <a className="underline" href="tel:+491781705249">+49 178 1705249</a></p>
      </div>
    </main>
  );
}
