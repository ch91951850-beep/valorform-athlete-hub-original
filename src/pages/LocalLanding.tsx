import { ServiceVisitInfo } from "@/components/ServiceVisitInfo";
import { ServiceKeyFacts, useCoreFaqs } from "@/components/ServiceKeyFacts";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { SEO } from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "react-router-dom";
import { ServiceFaq } from "@/components/ServiceFaq";
import { useTranslation } from "react-i18next";

/** Local landing pages: all visible copy and metadata use the selected locale. */
export type LocalSlug =
  | "leistungsdiagnostik-trudering"
  | "vo2max-test-riem"
  | "personal-trainer-muenchen-ost";

/** slug -> i18n key under `localLanding.pages` */
export const LOCAL_PAGE_KEYS: Record<LocalSlug, string> = {
  "leistungsdiagnostik-trudering": "truderingDiagnostics",
  "vo2max-test-riem": "vo2Riem",
  "personal-trainer-muenchen-ost": "trainerEast",
};

/**
 * The three core offerings surfaced on every local landing page so
 * "<service> + <location>" and "<service> near me" queries within the
 * ~20 km Munich-East radius land on a page that actually answers them.
 */
export const MAIN_SERVICES = [
  {
    nameKey: "services.athleticTraining",
    descKey: "svcAthletic",
    path: "/categories/athletic-training",
    serviceType: "Athletic Performance Training",
  },
  {
    nameKey: "services.footballTraining",
    descKey: "svcFootball",
    path: "/services/football-training",
    serviceType: "Football Coaching",
  },
  {
    nameKey: "services.nutrition",
    descKey: "svcNutrition",
    path: "/services/nutrition",
    serviceType: "Sports Nutrition Coaching",
  },
] as const;



export default function LocalLanding({ slug, munich = false }: { slug: LocalSlug; munich?: boolean }) {
  const { t } = useTranslation();
  const key = LOCAL_PAGE_KEYS[slug];
  const trainerFaqs = useCoreFaqs("trainer");
  if (!key) return null;

  const path = munich ? "/personal-trainer-munich" : `/${slug}`;
  const base = `localLanding.pages.${key}`;
  const neighborhood = munich ? t("auditSeo.trainerLocation") : t(`${base}.neighborhood`);
  const title = munich ? t("auditSeo.trainerTitle") : t(`${base}.title`);
  const description = munich ? t("auditSeo.trainerDescription") : t(`${base}.description`);
  const h1 = munich ? t("auditSeo.trainerH1") : t(`${base}.h1`);
  const body = t(`auditSeo.localBodies.${key}`, { returnObjects: true }) as string[];
  const isTrainerPage = key === "trainerEast";
  const faqs = [
    ...[1, 2, 3].map((i) => ({
      q: t(`${base}.faq${i}q`),
      a: t(`${base}.faq${i}a`),
    })),
    ...(isTrainerPage ? trainerFaqs : []),
  ];

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Service",
      name: h1,
      serviceType: "Sports Performance Coaching",
      areaServed: { "@type": "Place", name: `${neighborhood}, Munich` },
      provider: {
        "@type": "LocalBusiness",
        name: "Valorform",
        url: "https://valorform.com/",
        address: {
          "@type": "PostalAddress",
          streetAddress: "Adalbert-Stifter-Str. 13",
          addressLocality: "Haar-Ottendichl",
          postalCode: "85540",
          addressCountry: "DE",
        },
      },
      url: `https://valorform.com${path}`,
    },
    ...MAIN_SERVICES.map((s) => ({
      "@context": "https://schema.org",
      "@type": "Service",
      name: `${t(s.nameKey)} — ${neighborhood}`,
      serviceType: s.serviceType,
      url: `https://valorform.com${s.path}`,
      provider: { "@type": "LocalBusiness", name: "Valorform", url: "https://valorform.com/" },
      areaServed: {
        "@type": "GeoCircle",
        geoMidpoint: { "@type": "GeoCoordinates", latitude: 48.1246, longitude: 11.6905 },
        geoRadius: "20000",
        name: `${neighborhood}, Munich`,
      },
      description: t(`localLanding.${s.descKey}`, { location: neighborhood }),
    })),
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: t("localLanding.breadcrumbHome"), item: "https://valorform.com/" },
        { "@type": "ListItem", position: 2, name: neighborhood, item: `https://valorform.com${path}` },
      ],
    },
  ];


  return (
    <div className="min-h-screen bg-background">
      <SEO title={title} description={description} path={path} jsonLd={jsonLd} />
      <Navigation />
      <main id="main-content">
      <article className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <nav aria-label={t("localLanding.breadcrumbAria")} className="text-sm text-muted-foreground mb-6">
            <Link to="/" className="hover:text-primary">{t("localLanding.breadcrumbHome")}</Link>
            <span className="mx-2">/</span>
            <span>{neighborhood}</span>
          </nav>

          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">{h1}</h1>
          <p className="text-lg text-muted-foreground mb-8">{t(`${base}.intro`)}</p>

          <Card className="bg-card border-border mb-8">
            <CardContent className="p-8 space-y-6">
              {body.map((para, i) => (
                <p key={i} className="text-muted-foreground leading-relaxed text-base md:text-lg">
                  {para}
                </p>
              ))}
            </CardContent>
          </Card>

          <section aria-labelledby={`${slug}-services`} className="mb-10">
            <h2 id={`${slug}-services`} className="text-2xl md:text-3xl font-bold text-foreground mb-3">
              {t("localLanding.servicesTitle", { location: neighborhood })}
            </h2>
            <p className="text-muted-foreground mb-6">
              {t("localLanding.servicesIntro", { location: neighborhood })}
            </p>
            <div className="grid gap-4 md:grid-cols-3">
              {MAIN_SERVICES.map((s) => (
                <Card key={s.path} className="bg-card border-border h-full">
                  <CardContent className="p-6 flex flex-col h-full">
                    <h3 className="text-lg font-bold text-foreground mb-2">
                      {t(s.nameKey)} — {neighborhood}
                    </h3>
                    <p className="text-sm text-muted-foreground mb-4 flex-1">
                      {t(`localLanding.${s.descKey}`, { location: neighborhood })}
                    </p>
                    <Button asChild variant="outline" size="sm" className="w-full">
                      <Link to={s.path}>{t("localLanding.servicesCta")}</Link>
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
            <p className="text-sm text-muted-foreground mt-4">{t("localLanding.radiusNote")}</p>
          </section>



          <div className="flex flex-wrap gap-3 mb-10">
            <Button asChild size="lg">
              <Link to="/#contact">{t("localLanding.ctaConsult")}</Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link to="/services/vo2-max">{t("localLanding.ctaVo2")}</Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link to="/services/lactate-test">{t("localLanding.ctaLactate")}</Link>
            </Button>
          </div>

          <div className="text-sm text-muted-foreground border-t border-border pt-6">
            <p className="mb-2 font-semibold text-foreground">{t("localLanding.moreLocal")}</p>
            <ul className="flex flex-wrap gap-x-4 gap-y-2">
              <li><Link to="/leistungsdiagnostik-trudering" className="hover:text-primary underline-offset-4 hover:underline">{t("footer.localOffers.trudering")}</Link></li>
              <li><Link to="/vo2max-test-riem" className="hover:text-primary underline-offset-4 hover:underline">{t("footer.localOffers.vo2Riem")}</Link></li>
              <li><Link to="/personal-trainer-muenchen-ost" className="hover:text-primary underline-offset-4 hover:underline">{t("footer.localOffers.trainerEast")}</Link></li>
              <li><Link to="/personal-trainer-munich" className="hover:text-primary underline-offset-4 hover:underline">{t("footer.localOffers.trainerMunich")}</Link></li>
            </ul>
          </div>
        </div>

        {isTrainerPage && <ServiceKeyFacts service="trainer" />}
        <ServiceVisitInfo service={key} />
        <ServiceFaq title={t("localLanding.faqTitle")} items={faqs} idPrefix={slug} />
      </article>

      <ScrollToTop />
      </main>
      <Footer />
    </div>
  );
}
