import { saveCookiePreferences } from "@/lib/cookiePreferences";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { SEO } from "@/components/SEO";

const Cookies = () => {
  const { toast } = useToast();
  const { t } = useTranslation();

  const handleCookieChoice = (choice: string, accepted = false) => {
    saveCookiePreferences({ essential: true, analytics: accepted, marketing: accepted });
    toast({
      title: t("cookies.preferencesSaved"),
      description: `${t("cookies.youSelected")}: ${choice}`,
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <SEO
        title={`${t("cookies.title")} | ${t("auditSeo.legalSuffix")}`}
        description={t("auditSeo.cookiesDescription")}
        path="/cookies"
      />
      <Navigation />
      <main id="main-content">
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <h1 className="text-5xl md:text-6xl font-bold mb-12 text-foreground">
            {t("cookies.title")}
          </h1>
          
          <Card className="bg-card border-border mb-8">
            <CardContent className="p-8">
              <div className="space-y-6">
                {[3, 4, 5].map((index) => (
                  <section key={index}>
                    <h2 className="text-2xl font-bold mb-4 text-primary">{t(`privacy.sections.${index}.title`)}</h2>
                    <p className="text-muted-foreground leading-relaxed">{t(`privacy.sections.${index}.text`)}</p>
                    {index === 4 && <a href="https://lovable.dev/privacy" className="text-primary underline">{t("privacy.providerLink")}</a>}
                  </section>
                ))}
                <Link to="/privacy" className="text-primary underline">{t("auditSeo.privacyTitle")}</Link>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardContent className="p-8">
              <h2 className="text-2xl font-bold mb-6 text-foreground">{t("cookies.choices.title")}</h2>
              <div className="flex flex-col gap-4">
                <Button 
                  size="lg" 
                  className="w-full shadow-accent-glow"
                  onClick={() => handleCookieChoice(t("cookies.choices.acceptAll"), true)}
                >
                  {t("cookies.choices.acceptAll")}
                </Button>
                <Button 
                  size="lg" 
                  variant="outline" 
                  className="w-full"
                  onClick={() => handleCookieChoice(t("cookies.choices.necessaryOnly"))}
                >
                  {t("cookies.choices.necessaryOnly")}
                </Button>
                <Button 
                  size="lg" 
                  variant="outline" 
                  className="w-full"
                  onClick={() => handleCookieChoice(t("cookies.choices.rejectAll"))}
                >
                  {t("cookies.choices.rejectAll")}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <ScrollToTop />
      </main>
      <Footer />
    </div>
  );
};

export default Cookies;