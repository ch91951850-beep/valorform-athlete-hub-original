import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { SEO } from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "react-router-dom";
import { ServiceFaq } from "@/components/ServiceFaq";
import { useTranslation } from "react-i18next";

type LocalPage = {
  slug: string;
  title: string;
  description: string;
  h1: string;
  neighborhood: string;
  intro: string;
  paragraphs: string[];
  faqs: { q: string; a: string }[];
};

const PAGES: Record<string, LocalPage> = {
  "leistungsdiagnostik-trudering": {
    slug: "/leistungsdiagnostik-trudering",
    title: "Leistungsdiagnostik Trudering — VO2max & Laktattest | Valorform",
    description:
      "Sportwissenschaftliche Leistungsdiagnostik in München-Trudering: VO2max, Laktatstufentest und Körperanalyse für Amateurathleten, Läufer und Fußballer.",
    h1: "Leistungsdiagnostik Trudering — Sportwissenschaft für Amateure & Athleten",
    neighborhood: "Trudering",
    intro:
      "Valorform bietet in unmittelbarer Nähe zu Trudering, München-Ost, eine laborbasierte Leistungsdiagnostik für ambitionierte Freizeitsportler, Läufer, Fußballer und Ausdauerathleten. Statt Bauchgefühl trainierst du auf Basis realer physiologischer Daten.",
    paragraphs: [
      "Trudering ist einer der aktivsten Stadtteile im Münchner Osten: Läufer trainieren im Truderinger Wald, Amateurfußballer bei den lokalen Vereinen, und viele Berufstätige suchen einen wissenschaftlichen Zugang zu ihrem Training. Genau hier setzt unsere Leistungsdiagnostik an. In einem einzigen Termin messen wir deine maximale Sauerstoffaufnahme (VO2max), deine Laktatschwellen und deine Körperzusammensetzung — und übersetzen die Daten in konkrete, individuelle Trainingsbereiche.",
      "Unser Laktatstufentest auf dem Laufband oder Ergometer definiert deine aerobe Schwelle (LT1) und anaerobe Schwelle (LT2). Damit weißt du genau, in welcher Herzfrequenz du Grundlage trainierst, wo dein Tempodauerlauf beginnt und wann du in den Bereich hoher Ermüdung wechselst. Für Läufer aus Trudering, Riem und Waldtrudering bedeutet das: keine verschwendeten Läufe mehr, sondern jeder Kilometer mit klarem Ziel.",
      "Der VO2max-Test misst deine maximale aerobe Kapazität — den wichtigsten Einzelmarker für Ausdauerleistung. Wir kombinieren die Ergebnisse mit einer Körperzusammensetzungsanalyse (Fettmasse, Muskelmasse, Wasseranteil), sodass du eine vollständige physiologische Momentaufnahme bekommst. Amateurfußballer aus dem Münchner Osten nutzen die Daten, um ihre Ausdauer gezielt für 90-Minuten-Spiele aufzubauen.",
      "Nach der Diagnostik erhältst du eine ausführliche Auswertung inklusive Herzfrequenzzonen, Pace-Zonen und einem individuellen Trainingsplan. Auf Wunsch begleitet dich unser Coaching-Team in den folgenden Wochen — als Personal Trainer in München-Ost oder online mit periodisierten Trainingsplänen. Alle drei bis vier Monate empfehlen wir einen Retest, um deine Fortschritte objektiv zu messen und die Zonen neu zu justieren.",
      "Wir arbeiten mehrsprachig (Deutsch, Englisch, Polnisch, Niederländisch) und betreuen sowohl Einsteiger, die zum ersten Mal einen strukturierten Trainingsplan brauchen, als auch ambitionierte Amateurathleten, die bei Halbmarathons, Triathlons oder in der Kreisliga eine neue Bestleistung anstreben. Wenn du in Trudering oder Umgebung wohnst, ist Valorform dein Weg zu evidenzbasiertem Training — ohne Vermutungen, ohne Standardpläne aus dem Internet.",
    ],
    faqs: [
      {
        q: "Wie weit ist Valorform von Trudering entfernt?",
        a: "Unser Studio liegt in der Ingeborg-Bachmann-Straße, 81829 München, direkt im Münchner Osten und wenige Minuten von Trudering, Riem und Waldtrudering entfernt — bequem per Auto, S-Bahn oder Fahrrad erreichbar.",
      },
      {
        q: "Für wen ist die Leistungsdiagnostik in Trudering geeignet?",
        a: "Für Läufer, Amateurfußballer, Triathleten und generell alle Freizeitsportler, die auf Basis echter Daten trainieren wollen. Auch Einsteiger, die zum ersten Mal ihre Ausdauerbasis messen lassen möchten, sind willkommen.",
      },
      {
        q: "Was kostet ein VO2max-Test bei Valorform?",
        a: "Ein einzelner VO2max-Test kostet 149 €, ein Laktatstufentest 129 €. Als Kombi-Diagnostik (Laktat + VO2max) sparst du bei 229 €. Alle Preise inklusive ausführlicher Auswertung und individuellen Trainingszonen.",
      },
    ],
  },
  "vo2max-test-riem": {
    slug: "/vo2max-test-riem",
    title: "VO2max Test Riem — Ausdauerdiagnostik für Läufer | Valorform",
    description:
      "VO2max Test in München-Riem: maximale Sauerstoffaufnahme messen, Trainingszonen definieren, Ausdauer wissenschaftlich verbessern.",
    h1: "VO2max Test Riem — Deine maximale Sauerstoffaufnahme wissenschaftlich messen",
    neighborhood: "Riem",
    intro:
      "In München-Riem trainieren viele Läufer im Riemer Park und ambitionierte Amateurathleten in den Sportvereinen der Messestadt. Ein VO2max-Test bei Valorform verwandelt dieses Training in einen datengetriebenen Plan.",
    paragraphs: [
      "Die maximale Sauerstoffaufnahme (VO2max) ist der aussagekräftigste Einzelmarker deiner aeroben Leistungsfähigkeit. Sie zeigt, wie viel Sauerstoff deine Muskulatur unter maximaler Belastung verwerten kann — und ist damit der stärkste Prädiktor für deine Ausdauerleistung im Halbmarathon, Marathon, Radrennen oder 90-minütigen Fußballspiel. In unserem Studio nahe der Messestadt Riem messen wir VO2max direkt per Atemgasanalyse, statt sie zu schätzen.",
      "Der Test läuft als stufenförmiges Ausbelastungsprotokoll auf Laufband oder Ergometer. Alle 3–4 Minuten steigt die Intensität, während eine Metabolic-Cart deine Sauerstoffaufnahme und CO2-Abgabe atemzugweise misst. Am Ende erhältst du deinen exakten VO2max-Wert in ml/kg/min sowie deine ventilatorischen Schwellen (VT1 und VT2), die deine Grundlagen- und Schwellenzonen definieren.",
      "Für Läufer aus Riem, Trudering, Neuperlach und dem gesamten Münchner Osten heißt das: Du weißt endlich, mit welcher Pace du wirklich Grundlage trainierst, wo dein Tempolauf beginnt und in welchem Bereich Intervalle den maximalen VO2max-Anreiz setzen. Amateurfußballer profitieren, weil sie ihre Ausdauer gezielt an die metabolischen Anforderungen eines Spiels anpassen können — 8–12 km pro Match mit dutzenden hochintensiven Sprints.",
      "Ein einzelner Test dauert etwa 45–60 Minuten inklusive Warm-up, Messung und ausführlichem Debriefing. Du gehst mit einem personalisierten Zonenplan (Herzfrequenz und Pace), einem PDF-Report und konkreten Trainingsempfehlungen nach Hause. Auf Wunsch integrieren wir den Test in ein längerfristiges Coaching-Programm mit Retests alle 8–12 Wochen, um deinen Fortschritt objektiv zu messen.",
      "Studien zeigen, dass gezieltes Intervalltraining bei 90–95 % HFmax in Kombination mit hohem Grundlagenvolumen den VO2max-Wert bei Freizeitsportlern in 8–12 Wochen um 10–20 % steigern kann. Genau dieses Prinzip integrieren wir in jeden Plan — mit dem Unterschied, dass die Zonen bei dir individuell und getestet sind, statt aus einer allgemeinen Formel geschätzt.",
    ],
    faqs: [
      {
        q: "Wo genau findet der VO2max Test in Riem statt?",
        a: "Der Test findet in unserem Studio in der Ingeborg-Bachmann-Straße, 81829 München statt — nur wenige Minuten von der Messestadt Riem und dem Riemer Park entfernt, ideal für Läufer und Athleten aus dem Münchner Osten.",
      },
      {
        q: "Wie oft sollte ich meinen VO2max testen lassen?",
        a: "Wir empfehlen einen Retest alle 8–12 Wochen, damit du Fortschritte objektiv siehst und deine Trainingszonen an deine neue Leistungsfähigkeit angepasst werden können.",
      },
      {
        q: "Was ist ein guter VO2max-Wert für einen Amateurläufer?",
        a: "Untrainierte Männer liegen typischerweise bei 30–40 ml/kg/min, Frauen bei 25–35. Ambitionierte Amateurläufer erreichen 45–55 ml/kg/min, elitäre Ausdauerathleten über 70 ml/kg/min.",
      },
    ],
  },
  "personal-trainer-muenchen-ost": {
    slug: "/personal-trainer-muenchen-ost",
    title: "Personal Trainer München Ost — Wissenschaftliches Coaching | Valorform",
    description:
      "Personal Training in München-Ost: 1:1 Coaching, periodisierte Trainingspläne, Leistungsdiagnostik. Für Amateurathleten, Läufer und Fußballer.",
    h1: "Personal Trainer München Ost — Datengetriebenes 1:1 Coaching",
    neighborhood: "München Ost",
    intro:
      "Valorform ist dein Personal Trainer im Münchner Osten. Wir kombinieren sportwissenschaftliche Leistungsdiagnostik mit periodisiertem 1:1 Coaching — für messbare Fortschritte statt Standardpläne.",
    paragraphs: [
      "Im Münchner Osten — von Trudering über Riem, Bogenhausen und Berg am Laim bis Neuperlach — leben viele ambitionierte Freizeitsportler, Amateurfußballer und Läufer, die mehr wollen als generische Fitnessstudios. Sie suchen einen Personal Trainer, der versteht, wie Ausdauer, Kraft und Regeneration ineinandergreifen — und der jede Trainingseinheit auf Basis echter Daten plant, nicht auf Basis von Bauchgefühl.",
      "Unser Coaching startet immer mit einer vollständigen Bestandsaufnahme: Bewegungsanalyse, Körperzusammensetzung und optional VO2max- oder Laktatdiagnostik. Auf dieser Grundlage bauen wir einen periodisierten Trainingsplan, der Kraft, Ausdauer und Sport-Spezifik in klaren Blöcken kombiniert. Du weißt jederzeit, warum du diese Woche schwerer hebst, mehr Grundlage läufst oder eine Deload-Woche einlegst.",
      "Die Sessions laufen 1:1 in unserem Studio, im Freien in den Parks des Münchner Ostens oder online per Videocoaching. Amateurfußballer trainieren sport-spezifisch Antritt, Schnelligkeit und wiederholte Sprintausdauer. Läufer arbeiten an Ökonomie und Schwellenpower. Berufstätige, die einfach fitter und stärker werden wollen, bekommen ein effizientes Kraft- und Konditionsprogramm mit klarer Progression.",
      "Alle 4 Wochen führen wir einen Check-in durch: Wiegen, Fotos, Belastungswerte, subjektives Feedback. Alle 8–12 Wochen wiederholen wir die Diagnostik — so siehst du objektiv, wie sich VO2max, Laktatschwellen und Körperzusammensetzung verändern. Das ist der Unterschied zu klassischem Personal Training: bei uns ist Fortschritt keine Vermutung, sondern eine Kennzahl.",
      "Wir sprechen Deutsch, Englisch, Polnisch und Niederländisch, arbeiten mit Einsteigern genauso wie mit erfahrenen Amateurathleten und passen den Plan an deinen Alltag an — nicht umgekehrt. Wenn du im Münchner Osten wohnst und einen Personal Trainer suchst, der Wissenschaft mit echtem Coaching verbindet, bist du bei Valorform richtig.",
    ],
    faqs: [
      {
        q: "Wo trainiert man mit Valorform im Münchner Osten?",
        a: "Wir trainieren in unserem Studio in der Ingeborg-Bachmann-Straße, 81829 München, im Freien in Parks im Münchner Osten oder online per Videocoaching — je nachdem, was zu deinem Ziel und Alltag passt.",
      },
      {
        q: "Was kostet Personal Training bei Valorform?",
        a: "Personal Training startet ab 75 € pro Einheit. Wir bieten außerdem periodisierte Monatspakete (1–3 Sessions/Woche) und Elite-Pakete mit inkludierter Diagnostik. Alle Pläne findest du unter /view-plans.",
      },
      {
        q: "Kann ich als Anfänger direkt starten?",
        a: "Ja. Wir betreuen Einsteiger genauso wie erfahrene Amateurathleten. Jeder Plan wird an dein aktuelles Leistungsniveau, deine Erfahrung und deine Ziele individuell angepasst.",
      },
    ],
  },
};

export default function LocalLanding({ slug }: { slug: keyof typeof PAGES }) {
  const { t } = useTranslation();
  const p = PAGES[slug];
  if (!p) return null;

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Service",
      name: p.h1,
      serviceType: "Sports Performance Coaching",
      areaServed: { "@type": "Place", name: `${p.neighborhood}, Munich` },
      provider: {
        "@type": "LocalBusiness",
        name: "Valorform",
        url: "https://valorform.com/",
        address: {
          "@type": "PostalAddress",
          streetAddress: "Ingeborg-Bachmann-Str.",
          addressLocality: "Munich",
          postalCode: "81829",
          addressCountry: "DE",
        },
      },
      url: `https://valorform.com${p.slug}`,
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://valorform.com/" },
        { "@type": "ListItem", position: 2, name: p.neighborhood, item: `https://valorform.com${p.slug}` },
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <SEO title={p.title} description={p.description} path={p.slug} jsonLd={jsonLd} />
      <Navigation />

      <article className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground mb-6">
            <Link to="/" className="hover:text-primary">Home</Link>
            <span className="mx-2">/</span>
            <span>{p.neighborhood}</span>
          </nav>

          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">{p.h1}</h1>
          <p className="text-lg text-muted-foreground mb-8">{p.intro}</p>

          <Card className="bg-card border-border mb-8">
            <CardContent className="p-8 space-y-6">
              {p.paragraphs.map((para, i) => (
                <p key={i} className="text-muted-foreground leading-relaxed text-base md:text-lg">
                  {para}
                </p>
              ))}
            </CardContent>
          </Card>

          <div className="flex flex-wrap gap-3 mb-10">
            <Button asChild size="lg">
              <Link to="/?lng=de#contact">Kostenloses Erstgespräch anfragen</Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link to="/services/vo2-max?lng=de">VO2max Test buchen</Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link to="/services/lactate-test?lng=de">Laktattest buchen</Link>
            </Button>
          </div>

          <div className="text-sm text-muted-foreground border-t border-border pt-6">
            <p className="mb-2 font-semibold text-foreground">{t("footer.localOffersTitle")}</p>
            <ul className="flex flex-wrap gap-x-4 gap-y-2">
              <li><Link to="/leistungsdiagnostik-trudering" className="hover:text-primary underline-offset-4 hover:underline">{t("footer.localOffers.trudering")}</Link></li>
              <li><Link to="/vo2max-test-riem" className="hover:text-primary underline-offset-4 hover:underline">{t("footer.localOffers.vo2Riem")}</Link></li>
              <li><Link to="/personal-trainer-muenchen-ost" className="hover:text-primary underline-offset-4 hover:underline">{t("footer.localOffers.trainerEast")}</Link></li>
              <li><Link to="/personal-trainer-munich" className="hover:text-primary underline-offset-4 hover:underline">{t("footer.localOffers.trainerMunich")}</Link></li>
            </ul>
          </div>
        </div>

        <ServiceFaq title="Häufig gestellte Fragen" items={p.faqs} idPrefix={slug} />
      </article>

      <ScrollToTop />
      <Footer />
    </div>
  );
}

export { PAGES as LOCAL_LANDING_PAGES };
