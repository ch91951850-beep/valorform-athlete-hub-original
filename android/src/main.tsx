import { createRoot } from "react-dom/client";
import { HelmetProvider } from "react-helmet-async";
import App from "./App.tsx";
import "./index.css";
import "./i18n/config";
import { isSupportedLocale, splitLocalePath } from "@/lib/locale";
import { localizedPath, localeFromCountry } from "@/lib/localeFromCountry";
import { initialAuthUrl, isAuthReturn } from "@/lib/emailVerification";

if (typeof window !== "undefined" && !isAuthReturn(initialAuthUrl) && !splitLocalePath(window.location.pathname).locale && window.location.pathname !== "/") {
  window.location.replace(`/en${window.location.pathname}${window.location.search}${window.location.hash}`);
}

if (typeof window !== "undefined" && !isAuthReturn(initialAuthUrl) && !splitLocalePath(window.location.pathname).locale && window.location.pathname === "/") {
  const requestedLocale = new URLSearchParams(window.location.search).get("lng");
  if (!isSupportedLocale(requestedLocale)) {
    fetch("https://ipapi.co/country/", {
      cache: "no-store",
      credentials: "omit",
      headers: { Accept: "text/plain" },
    })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error(`Country lookup failed with HTTP ${response.status}`);
        }

        const countryCode = (await response.text()).trim();
        if (!/^[A-Za-z]{2}$/.test(countryCode)) {
          throw new Error("Country lookup returned an invalid country code");
        }

        const locale = localeFromCountry(countryCode);
        window.location.replace(
          localizedPath(locale, window.location.pathname, window.location.search, window.location.hash),
        );
      })
      .catch((error: unknown) => {
        console.warn("[locale-redirect] Unable to detect visitor country; keeping the current URL.", error);
      });
  }
}

// The prerendered static HTML ships a crawlable #seo-fallback block containing an
// <h1> so non-JS crawlers see real content. Once React hydrates, the route renders
// its own <h1> — leaving both in the DOM produced the "multiple <h1>" audit warning.
// Removing the fallback at hydration guarantees exactly one <h1> in both the raw
// HTML and the rendered DOM.
document.getElementById("seo-fallback")?.remove();

createRoot(document.getElementById("root")!).render(
  <HelmetProvider>
    <App />
  </HelmetProvider>
);
