import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { SEO } from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "react-router-dom";
import { ServiceFaq } from "@/components/ServiceFaq";
import { useTranslation } from "react-i18next";

/**
 * Local landing pages.
 *
 * Everything the crawler and the user *see as a label* — title, meta
 * description, OG/Twitter tags (via <SEO>), H1, intro, breadcrumb, CTA
 * buttons, FAQ and the location name itself — comes from i18n
 * (`localLanding.*`), so no German string such as "München Ost" leaks into
 * EN / PL / NL.
 *
 * The long-form article body below is intentionally German-only local SEO
 * copy targeting Munich neighbourhood queries; it is keyed per slug and is
 * excluded from the hardcoded-German audit (see src/test/localLanding.i18n.test.ts).
 */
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


const BODY: Record<LocalSlug, string[]> = {
  "leistungsdiagnostik-trudering": [
    "Trudering ist einer der aktivsten Stadtteile im Münchner Osten: Läufer trainieren im Truderinger Wald, Amateurfußballer bei den lokalen Vereinen, und viele Berufstätige suchen einen wissenschaftlichen Zugang zu ihrem Training. Genau hier setzt unsere Leistungsdiagnostik an. In einem einzigen Termin messen wir deine maximale Sauerstoffaufnahme (VO2max), deine Laktatschwellen und deine Körperzusammensetzung — und übersetzen die Daten in konkrete, individuelle Trainingsbereiche.",
    "Unser Laktatstufentest auf dem Laufband oder Ergometer definiert deine aerobe Schwelle (LT1) und anaerobe Schwelle (LT2). Damit weißt du genau, in welcher Herzfrequenz du Grundlage trainierst, wo dein Tempodauerlauf beginnt und wann du in den Bereich hoher Ermüdung wechselst. Für Läufer aus Trudering, Riem und Waldtrudering bedeutet das: keine verschwendeten Läufe mehr, sondern jeder Kilometer mit klarem Ziel.",
    "Der VO2max-Test misst deine maximale aerobe Kapazität — den wichtigsten Einzelmarker für Ausdauerleistung. Wir kombinieren die Ergebnisse mit einer Körperzusammensetzungsanalyse (Fettmasse, Muskelmasse, Wasseranteil), sodass du eine vollständige physiologische Momentaufnahme bekommst. Amateurfußballer aus dem Münchner Osten nutzen die Daten, um ihre Ausdauer gezielt für 90-Minuten-Spiele aufzubauen.",
    "Nach der Diagnostik erhältst du eine ausführliche Auswertung inklusive Herzfrequenzzonen, Pace-Zonen und einem individuellen Trainingsplan. Auf Wunsch begleitet dich unser Coaching-Team in den folgenden Wochen — als Personal Trainer in München-Ost oder online mit periodisierten Trainingsplänen. Alle drei bis vier Monate empfehlen wir einen Retest, um deine Fortschritte objektiv zu messen und die Zonen neu zu justieren.",
    "Wir arbeiten mehrsprachig (Deutsch, Englisch, Polnisch, Niederländisch) und betreuen sowohl Einsteiger, die zum ersten Mal einen strukturierten Trainingsplan brauchen, als auch ambitionierte Amateurathleten, die bei Halbmarathons, Triathlons oder in der Kreisliga eine neue Bestleistung anstreben.",
  ],
  "vo2max-test-riem": [
    "Die maximale Sauerstoffaufnahme (VO2max) ist der aussagekräftigste Einzelmarker deiner aeroben Leistungsfähigkeit. Sie zeigt, wie viel Sauerstoff deine Muskulatur unter maximaler Belastung verwerten kann — und ist damit der stärkste Prädiktor für deine Ausdauerleistung im Halbmarathon, Marathon, Radrennen oder 90-minütigen Fußballspiel. In unserem Studio nahe der Messestadt Riem messen wir VO2max direkt per Atemgasanalyse, statt sie zu schätzen.",
    "Der Test läuft als stufenförmiges Ausbelastungsprotokoll auf Laufband oder Ergometer. Alle 3–4 Minuten steigt die Intensität, während eine Metabolic-Cart deine Sauerstoffaufnahme und CO2-Abgabe atemzugweise misst. Am Ende erhältst du deinen exakten VO2max-Wert in ml/kg/min sowie deine ventilatorischen Schwellen (VT1 und VT2), die deine Grundlagen- und Schwellenzonen definieren.",
    "Für Läufer aus Riem, Trudering, Neuperlach und dem gesamten Münchner Osten heißt das: Du weißt endlich, mit welcher Pace du wirklich Grundlage trainierst, wo dein Tempolauf beginnt und in welchem Bereich Intervalle den maximalen VO2max-Anreiz setzen. Amateurfußballer profitieren, weil sie ihre Ausdauer gezielt an die metabolischen Anforderungen eines Spiels anpassen können.",
    "Ein einzelner Test dauert etwa 45–60 Minuten inklusive Warm-up, Messung und ausführlichem Debriefing. Du gehst mit einem personalisierten Zonenplan (Herzfrequenz und Pace), einem PDF-Report und konkreten Trainingsempfehlungen nach Hause. Auf Wunsch integrieren wir den Test in ein längerfristiges Coaching-Programm mit Retests alle 8–12 Wochen.",
    "Studien zeigen, dass gezieltes Intervalltraining bei 90–95 % HFmax in Kombination mit hohem Grundlagenvolumen den VO2max-Wert bei Freizeitsportlern in 8–12 Wochen um 10–20 % steigern kann. Genau dieses Prinzip integrieren wir in jeden Plan — mit individuell getesteten Zonen statt geschätzten Formelwerten.",
  ],
  "personal-trainer-muenchen-ost": [
    "Im Münchner Osten — von Trudering über Riem, Bogenhausen und Berg am Laim bis Neuperlach — leben viele ambitionierte Freizeitsportler, Amateurfußballer und Läufer, die mehr wollen als generische Fitnessstudios. Sie suchen einen Personal Trainer, der versteht, wie Ausdauer, Kraft und Regeneration ineinandergreifen — und der jede Trainingseinheit auf Basis echter Daten plant.",
    "Unser Coaching startet immer mit einer vollständigen Bestandsaufnahme: Bewegungsanalyse, Körperzusammensetzung und optional VO2max- oder Laktatdiagnostik. Auf dieser Grundlage bauen wir einen periodisierten Trainingsplan, der Kraft, Ausdauer und Sport-Spezifik in klaren Blöcken kombiniert.",
    "Die Sessions laufen 1:1 in unserem Studio, im Freien in den Parks des Münchner Ostens oder online per Videocoaching. Amateurfußballer trainieren sport-spezifisch Antritt, Schnelligkeit und wiederholte Sprintausdauer. Läufer arbeiten an Ökonomie und Schwellenpower.",
    "Alle 4 Wochen führen wir einen Check-in durch: Wiegen, Fotos, Belastungswerte, subjektives Feedback. Alle 8–12 Wochen wiederholen wir die Diagnostik — so siehst du objektiv, wie sich VO2max, Laktatschwellen und Körperzusammensetzung verändern.",
    "Wir sprechen Deutsch, Englisch, Polnisch und Niederländisch, arbeiten mit Einsteigern genauso wie mit erfahrenen Amateurathleten und passen den Plan an deinen Alltag an — nicht umgekehrt.",
  ],
};

export default function LocalLanding({ slug }: { slug: LocalSlug }) {
  const { t } = useTranslation();
  const key = LOCAL_PAGE_KEYS[slug];
  if (!key) return null;

  const path = `/${slug}`;
  const base = `localLanding.pages.${key}`;
  const neighborhood = t(`${base}.neighborhood`);
  const title = t(`${base}.title`);
  const description = t(`${base}.description`);
  const h1 = t(`${base}.h1`);
  const faqs = [1, 2, 3].map((i) => ({
    q: t(`${base}.faq${i}q`),
    a: t(`${base}.faq${i}a`),
  }));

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
              {BODY[slug].map((para, i) => (
                <p key={i} lang="de" className="text-muted-foreground leading-relaxed text-base md:text-lg">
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

        <ServiceFaq title={t("localLanding.faqTitle")} items={faqs} idPrefix={slug} />
      </article>

      <ScrollToTop />
      <Footer />
    </div>
  );
}
