import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { Card, CardContent } from "@/components/ui/card";
import { useTranslation } from "react-i18next";
import { SEO } from "@/components/SEO";

const Terms = () => {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen bg-background">
      <SEO
        title="Terms & Conditions — Valorform"
        description="Read Valorform's terms and conditions covering bookings, payments, cancellations and use of our coaching and testing services."
        path="/terms"
      />
      <Navigation />
      
      
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <h1 className="text-5xl md:text-6xl font-bold mb-12 text-foreground">
            {t("terms.title")}
          </h1>
          
          <Card className="bg-card border-border">
            <CardContent className="p-8">
              <div className="space-y-8">
                <div>
                  <h2 className="text-2xl font-bold mb-4 text-primary">{t("terms.acceptance.title")}</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    {t("terms.acceptance.text")}
                  </p>
                </div>

                <div>
                  <h2 className="text-2xl font-bold mb-4 text-primary">{t("terms.services.title")}</h2>
                  <p className="text-muted-foreground leading-relaxed mb-3">
                    {t("terms.services.text1")}
                  </p>
                  <p className="text-muted-foreground leading-relaxed">
                    {t("terms.services.text2")}
                  </p>
                </div>

                <div>
                  <h2 className="text-2xl font-bold mb-4 text-primary">{t("terms.payment.title")}</h2>
                  <p className="text-muted-foreground leading-relaxed mb-3">
                    {t("terms.payment.text1")}
                  </p>
                  <p className="text-muted-foreground leading-relaxed">
                    {t("terms.payment.text2")}
                  </p>
                </div>

                <div>
                  <h2 className="text-2xl font-bold mb-4 text-primary">{t("terms.cancellation.title")}</h2>
                  <p className="text-muted-foreground leading-relaxed mb-3">
                    {t("terms.cancellation.text1")}
                  </p>
                  <p className="text-muted-foreground leading-relaxed">
                    {t("terms.cancellation.text2")}
                  </p>
                </div>

                <div>
                  <h2 className="text-2xl font-bold mb-4 text-primary">{t("terms.liability.title")}</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    {t("terms.liability.text")}
                  </p>
                </div>

                <div>
                  <h2 className="text-2xl font-bold mb-4 text-primary">{t("terms.dataProtection.title")}</h2>
                  <p className="text-muted-foreground leading-relaxed mb-3">
                    {t("terms.dataProtection.text1")}
                  </p>
                  <ul className="list-disc list-inside text-muted-foreground space-y-2 ml-4">
                    <li>{t("terms.dataProtection.item1")}</li>
                    <li>{t("terms.dataProtection.item2")}</li>
                    <li>{t("terms.dataProtection.item3")}</li>
                    <li>{t("terms.dataProtection.item4")}</li>
                  </ul>
                  <p className="text-muted-foreground leading-relaxed mt-3">
                    {t("terms.dataProtection.text2")}
                  </p>
                </div>

                <div>
                  <h2 className="text-2xl font-bold mb-4 text-primary">{t("terms.rights.title")}</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    {t("terms.rights.text")}
                  </p>
                </div>

                <div>
                  <h2 className="text-2xl font-bold mb-4 text-primary">{t("terms.ip.title")}</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    {t("terms.ip.text")}
                  </p>
                </div>

                <div>
                  <h2 className="text-2xl font-bold mb-4 text-primary">{t("terms.changes.title")}</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    {t("terms.changes.text")}
                  </p>
                </div>

                <div>
                  <h2 className="text-2xl font-bold mb-4 text-primary">{t("terms.contact.title")}</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    {t("terms.contact.text")}
                  </p>
                </div>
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

export default Terms;