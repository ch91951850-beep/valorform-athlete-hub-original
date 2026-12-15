import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { StaticMap } from "@/components/StaticMap";
import { SEO } from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const PHONE = "+491781705249";
const EMAIL = "inquiry@valorform.com";
const DIRECTIONS_URL = "https://www.google.com/maps/dir/?api=1&destination=Adalbert-Stifter-Str.+13%2C+85540+Haar";

const SERVICE_LINKS = [
  { titleKey: "services.evaluation", path: "/services/evaluation" },
  { titleKey: "services.fatAnalysis", path: "/services/fat-analysis" },
  { titleKey: "services.footballTraining", path: "/services/football-training" },
  { titleKey: "services.fullBodyWeight", path: "/services/full-body-weight" },
  { titleKey: "services.gymTraining", path: "/services/gym-training" },
  { titleKey: "services.lactateTest", path: "/services/lactate-test" },
  { titleKey: "services.nutrition", path: "/services/nutrition" },
  { titleKey: "services.performanceDiagnostic", path: "/services/performance-diagnostic" },
  { titleKey: "services.psychology", path: "/services/psychology" },
  { titleKey: "services.vo2Max", path: "/services/vo2-max" },
];

/** Contact and location in one place: address, map, opening hours, phone and email. The enquiry form stays the single one on the homepage. */
export default function Contact() {
  const { t } = useTranslation();
  const asList = (value: unknown): string[] => (Array.isArray(value) ? (value as string[]) : []);
  const bookingSteps = asList(t("contactPage.bookingSteps", { returnObjects: true }));
  const visitItems = asList(t("contactPage.visitItems", { returnObjects: true }));
  // The ten services, always in alphabetical order for the visitor's language.
  const services = SERVICE_LINKS.slice().sort((a, b) => t(a.titleKey).localeCompare(t(b.titleKey)));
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
            <StaticMap height={360} />
          </section>

          <section className="mt-8">
            <h2 className="text-2xl font-bold text-foreground mb-3">{t("contactPage.directionsTitle")}</h2>
            <p className="text-muted-foreground leading-relaxed mb-3">{t("contactPage.directionsText")}</p>
            {/* Owner still has to supply these facts; the export reports the open placeholders. */}
            <ul className="list-disc pl-5 text-muted-foreground leading-relaxed space-y-1">
              <li><strong className="text-foreground">{t("contactPage.parkingLabel")}:</strong> [PARKING]</li>
              <li><strong className="text-foreground">{t("contactPage.transportLabel")}:</strong> [PUBLIC_TRANSPORT]</li>
            </ul>
          </section>

          <section className="mt-8">
            <h2 className="text-2xl font-bold text-foreground mb-3">{t("contactPage.bookingTitle")}</h2>
            <ol className="list-decimal pl-5 text-muted-foreground leading-relaxed space-y-2">
              {bookingSteps.map((step) => <li key={step}>{step}</li>)}
            </ol>
            <Button asChild className="mt-4">
              <Link to="/book">{t("bookPage.navLabel")}</Link>
            </Button>
          </section>

          <section className="mt-8">
            <h2 className="text-2xl font-bold text-foreground mb-3">{t("contactPage.visitTitle")}</h2>
            <ul className="list-disc pl-5 text-muted-foreground leading-relaxed space-y-2">
              {visitItems.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </section>

          <section className="mt-8">
            <h2 className="text-2xl font-bold text-foreground mb-3">{t("contactPage.coachTitle")}</h2>
            <p className="text-muted-foreground leading-relaxed">{t("visit.coachText")}</p>
          </section>

          <section className="mt-8">
            <h2 className="text-2xl font-bold text-foreground mb-3">{t("contactPage.servicesTitle")}</h2>
            <p className="text-muted-foreground leading-relaxed mb-3">{t("contactPage.servicesText")}</p>
            <ul className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
              {services.map((service) => (
                <li key={service.path}><Link to={service.path} className="text-primary underline underline-offset-4">{t(service.titleKey)}</Link></li>
              ))}
            </ul>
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
