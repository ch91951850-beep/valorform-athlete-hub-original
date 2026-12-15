import { createRoot } from "react-dom/client";
import { HelmetProvider } from "react-helmet-async";
import App from "./App.tsx";
import "./index.css";
import { i18nReady } from "./i18n/config";
import { isSupportedLocale, localizedPath, splitLocalePath } from "@/lib/locale";
import { initialAuthUrl, isAuthReturn } from "@/lib/emailVerification";

// URLs without a language prefix are not pages of their own: deep links go to
// English. The bare address is a real page with a language choice and never
// forwards on its own; only an explicit ?lng= link is followed.
// No IP or location lookup is made.
if (typeof window !== "undefined" && !isAuthReturn(initialAuthUrl) && !splitLocalePath(window.location.pathname).locale) {
  const { pathname, search, hash } = window.location;
  if (pathname !== "/") {
    window.location.replace(localizedPath("en", pathname, search, hash));
  } else {
    const requested = new URLSearchParams(search).get("lng");
    if (isSupportedLocale(requested)) window.location.replace(localizedPath(requested, "/", "", hash));
  }
}

// Render once the visitor's language is loaded, so no page ever shows text keys.
const mount = () => createRoot(document.getElementById("root")!).render(
  <HelmetProvider>
    <App />
  </HelmetProvider>
);
i18nReady.then(mount, mount);
