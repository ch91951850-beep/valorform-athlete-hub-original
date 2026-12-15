import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { SEO } from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const PHONE = "+491781705249";
const EMAIL = "inquiry@valorform.com";
const DIRECTIONS_URL = "https://www.google.com/maps/dir/?api=1&destination=Adalbert-Stifter-Str.+13%2C+85540+Haar";
const MAP_URL = "https://www.openstreetmap.org/export/embed.html?bbox=11.6920%2C48.1030%2C11.7420%2C48.1290&layer=mapnik&marker=48.1160%2C11.7170";

/** Contact and location in one place: address, map, opening hours, phone and email. The enquiry form stays the single one on the homepage. */
export default function Contact() {
  const { t } = useTranslation();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    name: t("contactPage.h1"),
    url: "https://valorform.com/contact",
    mainEntity: { "@type": "LocalBusiness", name: "Valorform" },
  };
  return (
    <div className="min-h-screen bg-background">
      <SEO title={t("contactPage.title")} description={t("contactPage.description")} path="/contact" jsonLd={jsonLd} breadcrumbName={t("contactPage.navLabel")} />
      <Navigation />
      <main id="main-content" className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">{t("contactPage.h1")}</h1>
          <p className="text-lg text-muted-foreground mb-8 leading-relaxed">{t("contactPage.intro")}</p>

          <div className="grid gap-4 md:grid-cols-2">
            <Card className="bg-card border-border">
              <CardContent className="p-6">
                <h2 className="text-xl font-semibold text-primary mb-2">{t("contactPage.addressTitle")}</h2>
                <address className="not-italic text-muted-foreground leading-relaxed mb-3">
                  Valorform<br />
                  {t("footer.address.line1")}<br />
                  {t("footer.address.line2")}
                </address>
                <p className="text-muted-foreground leading-relaxed mb-3">{t("contactPage.areaText")}</p>
                <a href={DIRECTIONS_URL} target="_blank" rel="noopener noreferrer" className="text-primary font-semibold underline underline-offset-4">
                  {t("visit.mapLink")}
                </a>
              </CardContent>
            </Card>
            <Card className="bg-card border-border">
              <CardContent className="p-6">
                <h2 className="text-xl font-semibold text-primary mb-2">{t("businessHours.title")}</h2>
                <p className="text-muted-foreground leading-relaxed">{t("businessHours.weekday")}</p>
                <p className="text-muted-foreground leading-relaxed">{t("businessHours.saturday")}</p>
                <p className="text-muted-foreground leading-relaxed mb-4">{t("businessHours.appointment")}</p>
                <h2 className="text-xl font-semibold text-primary mb-2">{t("contactPage.phoneTitle")}</h2>
                <p className="mb-4"><a href={`tel:${PHONE}`} className="text-foreground underline underline-offset-4">+49 178 1705249</a></p>
                <h2 className="text-xl font-semibold text-primary mb-2">{t("contactPage.emailTitle")}</h2>
                <p><a href={`mailto:${EMAIL}`} className="text-foreground underline underline-offset-4">{EMAIL}</a></p>
              </CardContent>
            </Card>
          </div>

          <section className="mt-8">
            <h2 className="text-2xl font-bold text-foreground mb-3">{t("contactPage.mapTitle")}</h2>
            <iframe
              title={t("contactPage.mapAria")}
              src={MAP_URL}
              width="100%"
              height="360"
              style={{ border: 0, borderRadius: "0.5rem" }}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </section>

          <section className="mt-8 rounded-xl border border-primary/30 bg-primary/5 p-6">
            <h2 className="text-2xl font-bold text-foreground mb-2">{t("contactPage.formTitle")}</h2>
            <p className="text-muted-foreground mb-4 leading-relaxed">{t("contactPage.formText")}</p>
            <Button asChild><Link to="/#contact">{t("contactPage.formLink")}</Link></Button>
          </section>
        </div>
      </main>
      <ScrollToTop />
      <Footer />
    </div>
  );
}
