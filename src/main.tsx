import { createRoot } from "react-dom/client";
import { HelmetProvider } from "react-helmet-async";
import App from "./App.tsx";
import "./index.css";
import { i18nReady } from "./i18n/config";
import { isSupportedLocale, localizedPath, preferredLocale, splitLocalePath } from "@/lib/locale";
import { initialAuthUrl, isAuthReturn } from "@/lib/emailVerification";

// URLs without a language prefix are not pages of their own. Deep links go to
// English; the bare address goes to the visitor's saved or browser language.
// No IP or location lookup is made.
if (typeof window !== "undefined" && !isAuthReturn(initialAuthUrl) && !splitLocalePath(window.location.pathname).locale) {
  const { pathname, search, hash } = window.location;
  if (pathname !== "/") {
    window.location.replace(localizedPath("en", pathname, search, hash));
  } else if (!(window as Window & { __VALORFORM_PRERENDER__?: boolean }).__VALORFORM_PRERENDER__) {
    const requested = new URLSearchParams(search).get("lng");
    let stored: string | null = null;
    try { stored = window.localStorage.getItem("i18nextLng"); } catch { /* storage unavailable */ }
    const locale = isSupportedLocale(requested) ? requested : preferredLocale(stored, navigator.languages ?? [navigator.language]);
    window.location.replace(localizedPath(locale, "/", search, hash));
  }
}

// Render once the visitor's language is loaded, so no page ever shows text keys.
const mount = () => createRoot(document.getElementById("root")!).render(
  <HelmetProvider>
    <App />
  </HelmetProvider>
);
i18nReady.then(mount, mount);
