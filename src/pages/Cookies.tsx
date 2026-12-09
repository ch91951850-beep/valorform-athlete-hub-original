import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useTranslation } from "react-i18next";
import { SEO } from "@/components/SEO";

const Cookies = () => {
  const { toast } = useToast();
  const { t } = useTranslation();

  const handleCookieChoice = (choice: string) => {
    toast({
      title: t("cookies.preferencesSaved"),
      description: `${t("cookies.youSelected")}: ${choice}`,
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <SEO
        title="Cookie Policy — Valorform"
        description="How Valorform uses cookies and similar technologies, and how to manage your cookie preferences."
        path="/cookies"
      />
      <Navigation />
      
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <h1 className="text-5xl md:text-6xl font-bold mb-12 text-foreground">
            {t("cookies.title")}
          </h1>
          
          <Card className="bg-card border-border mb-8">
            <CardContent className="p-8">
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-bold mb-4 text-primary">{t("cookies.whatAreCookies")}</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    {t("cookies.whatAreCookiesText")}
                  </p>
                </div>

                <div>
                  <h2 className="text-2xl font-bold mb-4 text-primary">{t("cookies.types.title")}</h2>
                  
                  <div className="space-y-4 mt-4">
                    <div>
                      <h3 className="text-lg font-semibold text-foreground mb-2">{t("cookies.types.necessary.title")}</h3>
                      <p className="text-muted-foreground">
                        {t("cookies.types.necessary.text")}
                      </p>
                    </div>

                    <div>
                      <h3 className="text-lg font-semibold text-foreground mb-2">{t("cookies.types.performance.title")}</h3>
                      <p className="text-muted-foreground">
                        {t("cookies.types.performance.text")}
                      </p>
                    </div>

                    <div>
                      <h3 className="text-lg font-semibold text-foreground mb-2">{t("cookies.types.functionality.title")}</h3>
                      <p className="text-muted-foreground">
                        {t("cookies.types.functionality.text")}
                      </p>
                    </div>

                    <div>
                      <h3 className="text-lg font-semibold text-foreground mb-2">{t("cookies.types.marketing.title")}</h3>
                      <p className="text-muted-foreground">
                        {t("cookies.types.marketing.text")}
                      </p>
                    </div>
                  </div>
                </div>

                <div>
                  <h2 className="text-2xl font-bold mb-4 text-primary">{t("cookies.managing.title")}</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    {t("cookies.managing.text")}
                  </p>
                </div>
                <div>
                  <h2 className="text-2xl font-bold mb-4 text-primary">{t("cookies.geoLocaleTitle")}</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    {t("cookies.geoLocaleText")}{" "}
                    <a href="https://ipapi.co/" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                      ipapi.co
                    </a>
                  </p>
                </div>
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
                  onClick={() => handleCookieChoice(t("cookies.choices.acceptAll"))}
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
      <Footer />
    </div>
  );
};

export default Cookies;