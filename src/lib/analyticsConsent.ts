export function hasAnalyticsConsent(storage: Pick<Storage, "getItem">): boolean {
  try {
    const stored = storage.getItem("valorform_cookie_consent");
    if (!stored) return false;
    const preferences: unknown = JSON.parse(stored);
    return (
      typeof preferences === "object" &&
      preferences !== null &&
      "analytics" in preferences &&
      preferences.analytics === true
    );
  } catch {
    return false;
  }
}
