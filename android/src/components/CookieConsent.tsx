import { saveCookiePreferences } from "@/lib/cookiePreferences";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

const COOKIE_CONSENT_KEY = "valorform_cookie_consent";

interface CookiePreferences {
  essential: boolean;
  analytics: boolean;
  marketing: boolean;
}

export const CookieConsent = () => {
  const { t } = useTranslation();
  const [isVisible, setIsVisible] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [preferences, setPreferences] = useState<CookiePreferences>({
    essential: true,
    analytics: false,
    marketing: false,
  });

  useEffect(() => {
    const consent = localStorage.getItem(COOKIE_CONSENT_KEY);
    if (!consent) {
      // Small delay for smooth entrance
      const timer = setTimeout(() => setIsVisible(true), 1000);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleClose = () => {
    setIsClosing(true);
    setTimeout(() => {
      setIsVisible(false);
    }, 300);
  };

  const savePreferences = (prefs: CookiePreferences) => {
    saveCookiePreferences({ ...prefs, essential: true });
    handleClose();
  };

  const acceptAll = () => {
    savePreferences({ essential: true, analytics: true, marketing: true });
  };

  const acceptEssential = () => {
    savePreferences({ essential: true, analytics: false, marketing: false });
  };

  const saveCustom = () => {
    savePreferences(preferences);
  };

  if (!isVisible) return null;

  return (
    <div
      role="region"
      aria-label={t("cookies.consentTitle")}
      className={`fixed bottom-0 left-0 right-0 z-50 p-2 sm:p-3 transition duration-300 ${
        isClosing ? "translate-y-full opacity-0" : "translate-y-0 opacity-100"
      }`}
    >
      <div className="container mx-auto max-w-3xl">
        <div className="bg-card border border-border rounded-lg shadow-2xl px-4 py-3">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <p className="text-sm text-muted-foreground flex-1">
              {t("cookies.consentShort")}{" "}
              <Link to="/cookies" className="text-primary underline underline-offset-2">
                {t("cookies.learnMore")}
              </Link>
            </p>
            <div className="grid grid-cols-2 gap-2 sm:w-64 flex-shrink-0">
              <Button size="sm" variant="outline" className="w-full" onClick={acceptEssential}>
                {t("cookies.reject")}
              </Button>
              <Button size="sm" variant="outline" className="w-full" onClick={acceptAll}>
                {t("cookies.accept")}
              </Button>
            </div>
          </div>

          <div className="mt-2">
            {!showDetails ? (
              <button
                type="button"
                onClick={() => setShowDetails(true)}
                className="text-xs text-muted-foreground underline underline-offset-2 hover:text-foreground transition-colors"
              >
                {t("cookies.customize")}
              </button>
            ) : (
              <div className="space-y-2 pt-2 border-t border-border">
                <label className="flex items-center gap-3 cursor-not-allowed">
                  <input type="checkbox" checked disabled className="h-4 w-4 rounded border-border" />
                  <span className="text-sm text-foreground">
                    {t("cookies.essential")} ({t("cookies.required")})
                  </span>
                </label>
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={preferences.analytics}
                    onChange={(e) => setPreferences({ ...preferences, analytics: e.target.checked })}
                    className="h-4 w-4 rounded border-border accent-primary"
                  />
                  <span className="text-sm text-foreground">{t("cookies.analytics")}</span>
                </label>
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={preferences.marketing}
                    onChange={(e) => setPreferences({ ...preferences, marketing: e.target.checked })}
                    className="h-4 w-4 rounded border-border accent-primary"
                  />
                  <span className="text-sm text-foreground">{t("cookies.marketing")}</span>
                </label>
                <Button size="sm" variant="ghost" onClick={saveCustom}>
                  {t("cookies.savePreferences")}
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
