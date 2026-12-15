import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { Card, CardContent } from "@/components/ui/card";
import { useTranslation } from "react-i18next";
import { SEO } from "@/components/SEO";

const Imprint = () => {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen bg-background">
      <SEO
        title={`${t("imprint.title")} | ${t("auditSeo.legalSuffix")}`}
        description={t("auditSeo.imprintDescription")}
        path="/imprint"
      />
      <Navigation />
      <main id="main-content">
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <h1 className="text-5xl md:text-6xl font-bold mb-12 text-foreground">{t("imprint.title")}</h1>

          <Card className="bg-card border-border">
            <CardContent className="p-8">
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-bold mb-3 text-primary">{t("imprint.companyInfo.title")}</h2>
                  <p className="text-muted-foreground mb-2">
                    <strong className="text-foreground">{t("imprint.companyInfo.name")}:</strong>{" "}
                    {t("imprint.companyInfo.nameValue")}
                  </p>
                  <p className="text-muted-foreground mb-2">
                    <strong className="text-foreground">{t("imprint.companyInfo.address")}:</strong>{" "}
                    {t("imprint.companyInfo.addressValue")}
                  </p>
                  <p className="text-muted-foreground mb-2">
                    <strong className="text-foreground">{t("imprint.companyInfo.registration")}:</strong>{" "}
                    {t("imprint.companyInfo.registrationValue")}
                  </p>
                  <p className="text-muted-foreground mb-2">
                    <strong className="text-foreground">{t("imprint.companyInfo.vat")}:</strong>{" "}
                    {t("imprint.companyInfo.vatValue")}
                  </p>
                </div>

                <div>
                  <h2 className="text-2xl font-bold mb-3 text-primary">{t("imprint.contact.title")}</h2>
                  <p className="text-muted-foreground mb-2">
                    <strong className="text-foreground">{t("imprint.contact.email")}:</strong> inquiry@valorform.com
                  </p>
                  <p className="text-muted-foreground mb-2">
                    <strong className="text-foreground">{t("imprint.contact.phone")}:</strong>{" "}
                    <a href="tel:+491781705249" className="hover:text-primary transition-colors">
                      +491781705249
                    </a>
                  </p>
                  <p className="text-muted-foreground mb-2">
                    <strong className="text-foreground">{t("imprint.contact.website")}:</strong> www.valorform.com
                  </p>
                </div>

                <div>
                  <h2 className="text-2xl font-bold mb-3 text-primary">{t("imprint.responsible.title")}</h2>
                  <p className="text-muted-foreground">
                    <strong className="text-foreground">{t("imprint.responsible.name")}:</strong>{" "}
                    {t("imprint.responsible.nameValue")}
                  </p>
                  <p className="text-muted-foreground">
                    <strong className="text-foreground">{t("imprint.responsible.position")}:</strong>{" "}
                    {t("imprint.responsible.positionValue")}
                  </p>
                </div>

                <div>
                  <h2 className="text-2xl font-bold mb-3 text-primary">{t("imprint.dispute.title")}</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    {t("imprint.dispute.text1")}
                    <a
                      href="https://ec.europa.eu/consumers/odr"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary hover:underline ml-1"
                    >
                      https://ec.europa.eu/consumers/odr
                    </a>
                  </p>
                  <p className="text-muted-foreground mt-2 leading-relaxed">{t("imprint.dispute.text2")}</p>
                </div>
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

export default Imprint;
