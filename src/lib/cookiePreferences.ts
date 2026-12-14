export type CookiePreferences = { essential: true; analytics: boolean; marketing: boolean };

/** Cookie-page choices and the banner must notify the same consent-aware services. */
export function saveCookiePreferences(preferences: CookiePreferences): void {
  localStorage.setItem("valorform_cookie_consent", JSON.stringify(preferences));
  window.dispatchEvent(new CustomEvent("valorform:consent-change", { detail: preferences }));
}
