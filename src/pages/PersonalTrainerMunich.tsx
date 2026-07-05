import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { SEO } from "@/components/SEO";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

/**
 * Bilingual (DE + EN) landing page targeting "personal trainer munich" and
 * "personal training münchen". Static German copy so DE search engines index
 * localized text regardless of the client-side i18n language.
 */

const faqs = [
  {
    q: "Was kostet ein Personal Trainer in München?",
    a: "Bei Valorform beginnt Personal Training in München ab 45 € pro Session. Wir bieten Einzelsessions, 4er- und 8er-Pakete sowie periodisierte Monatspläne mit Kraft-, Ausdauer- und Ernährungscoaching an.",
  },
  {
    q: "Wo trainiert Valorform in München?",
    a: "Wir trainieren stadtweit in München — sowohl im Studio als auch outdoor (u. a. Englischer Garten, Olympiapark, Isarauen) — und bieten zusätzlich Online-Coaching für Kund:innen außerhalb Münchens an.",
  },
  {
    q: "Für wen ist Personal Training in München geeignet?",
    a: "Für Einsteiger:innen, Freizeitsportler:innen und Wettkampfathlet:innen. Wir starten mit einer Leistungsdiagnostik (Bewegungsscreen, Laktattest, VO2max), erstellen daraus einen periodisierten Plan und begleiten dich 1:1 durch jede Trainingseinheit.",
  },
  {
    q: "Wie schnell sehe ich Ergebnisse mit einem Personal Trainer in München?",
    a: "Erste messbare Fortschritte (Kraft, Ausdauerbasis, Körperzusammensetzung) sind in 6–8 Wochen realistisch. Nach 12 Wochen strukturiertem Personal Training in München sehen die meisten Kund:innen deutliche Zuwächse an VO2max, Laktatschwelle und Muskelmasse.",
  },
  {
    q: "Bietet ihr auch Online Personal Training an?",
    a: "Ja. Wenn du nicht in München bist oder flexibel trainieren willst, coachen wir dich per Video-Call, App-Programm und wöchentlichen Check-ins — mit denselben Testdaten und periodisierten Plänen wie vor Ort.",
  },
];

export default function PersonalTrainerMunich() {
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  const serviceJsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "Personal Training München — Valorform",
    serviceType: "Personal Training",
    areaServed: [
      { "@type": "City", name: "Munich" },
      { "@type": "City", name: "München" },
      { "@type": "Country", name: "Germany" },
    ],
    provider: {
      "@type": "LocalBusiness",
      name: "Valorform",
      url: "https://valorform.com/",
      address: {
        "@type": "PostalAddress",
        addressLocality: "München",
        addressRegion: "Bayern",
        addressCountry: "DE",
      },
    },
    url: "https://valorform.com/personal-trainer-munich",
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: "EUR",
      lowPrice: "45",
      highPrice: "199",
      offerCount: "6",
    },
  };

  return (
    <div className="min-h-screen bg-background">
      <SEO
        title="Personal Trainer München — Personal Training | Valorform"
        description="Personal Trainer in München: 1:1 Personal Training, Leistungsdiagnostik, Laktat- & VO2max-Test, Kraft- und Ausdauercoaching. Termine im Studio, outdoor oder online."
        path="/personal-trainer-munich"
        ogType="product"
        jsonLd={[serviceJsonLd, faqJsonLd]}
      />
      <Navigation />

      <main className="pt-32 pb-20 px-4">
        <article className="container mx-auto max-w-4xl">
          <header className="mb-10">
            <p className="text-sm uppercase tracking-wider text-primary mb-3">
              Personal Training · München · Online
            </p>
            <h1 className="text-4xl md:text-5xl font-bold mb-4 text-foreground">
              Personal Trainer München — Personal Training mit Sportwissenschaft
            </h1>
            <p className="text-lg text-muted-foreground">
              Valorform ist dein Personal Trainer in München für messbare
              Ergebnisse: Leistungsdiagnostik, Laktattest, VO2max-Test und
              periodisierte 1:1-Programme für Freizeit- und Wettkampfsportler:innen.
              Personal Training München — im Studio, outdoor im Englischen Garten
              oder online, je nachdem was zu deinem Alltag passt.
            </p>
          </header>

          <section className="mb-10">
            <h2 className="text-3xl font-bold mb-4 text-foreground">
              Warum Personal Training in München mit Valorform?
            </h2>
            <p className="text-muted-foreground leading-relaxed mb-3">
              Als <strong>Personal Trainer in München</strong> arbeiten wir
              anders als klassische Fitnessstudios: Jedes Programm beginnt mit
              einer echten <strong>Leistungsdiagnostik</strong> — Bewegungs-Screen,
              Kraftbasis, Laktatstufen-Test und optional VO2max — damit dein
              Trainingsplan auf Daten basiert und nicht auf Bauchgefühl.
            </p>
            <p className="text-muted-foreground leading-relaxed">
              Anschließend baust du mit deinem Personal Trainer in München
              einen periodisierten Wochenplan aus Kraft, Ausdauer,
              Regeneration und Ernährung. Wir tracken Fortschritt mit klaren
              KPIs (Wattzahlen, Laktatschwelle, Körperfett, Kraftwerte) und
              passen die Belastung alle 4–6 Wochen an.
            </p>
          </section>

          <section className="mb-10">
            <h2 className="text-3xl font-bold mb-4 text-foreground">
              Personal Training München — Angebote &amp; Preise
            </h2>
            <div className="grid md:grid-cols-2 gap-4 mb-4">
              <Card className="bg-card border-border">
                <CardContent className="p-6">
                  <h3 className="text-xl font-semibold text-foreground mb-2">
                    1:1 Personal Training München
                  </h3>
                  <p className="text-muted-foreground mb-3">
                    Einzelsession Kraft, Athletik oder Fußball-spezifisch mit
                    deinem Personal Trainer in München. Studio oder outdoor.
                  </p>
                  <Button asChild size="sm">
                    <Link to="/services/gym-training">Zum Kraft- &amp; Gym-Training</Link>
                  </Button>
                </CardContent>
              </Card>
              <Card className="bg-card border-border">
                <CardContent className="p-6">
                  <h3 className="text-xl font-semibold text-foreground mb-2">
                    Periodisierte Monatspläne
                  </h3>
                  <p className="text-muted-foreground mb-3">
                    3-Monats-Coaching mit Leistungsdiagnostik, wöchentlichem
                    1:1 Personal Training und Ernährungsplan.
                  </p>
                  <Button asChild size="sm">
                    <Link to="/view-plans">Alle Pläne ansehen</Link>
                  </Button>
                </CardContent>
              </Card>
              <Card className="bg-card border-border">
                <CardContent className="p-6">
                  <h3 className="text-xl font-semibold text-foreground mb-2">
                    Leistungsdiagnostik München
                  </h3>
                  <p className="text-muted-foreground mb-3">
                    Laktattest, VO2max-Test, Körperanalyse — die Datenbasis
                    für effektives Personal Training in München.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <Button asChild size="sm" variant="outline">
                      <Link to="/services/lactate-test">Laktattest</Link>
                    </Button>
                    <Button asChild size="sm" variant="outline">
                      <Link to="/services/vo2-max">VO2max</Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-card border-border">
                <CardContent className="p-6">
                  <h3 className="text-xl font-semibold text-foreground mb-2">
                    Online Personal Training
                  </h3>
                  <p className="text-muted-foreground mb-3">
                    Du bist nicht in München? Wir coachen dich per Video-Call,
                    App-Programm und wöchentlichen Check-ins.
                  </p>
                  <Button asChild size="sm" variant="outline">
                    <Link to="/areas-of-expertise">Coaching-Bereiche</Link>
                  </Button>
                </CardContent>
              </Card>
            </div>
          </section>

          <section className="mb-10">
            <h2 className="text-3xl font-bold mb-4 text-foreground">
              Trainingsorte in München
            </h2>
            <p className="text-muted-foreground leading-relaxed mb-3">
              Personal Training in München — flexibel dort, wo du am besten
              trainierst: im Partner-Studio in Bogenhausen, outdoor im
              Englischen Garten, auf der Laufbahn am Olympiapark oder an den
              Isarauen. Für Fußball-spezifisches Training nutzen wir
              Kunstrasenplätze im Münchner Norden und Osten.
            </p>
          </section>

          <section className="mb-10">
            <h2 className="text-3xl font-bold mb-4 text-foreground">
              Personal Trainer Munich — English summary
            </h2>
            <p className="text-muted-foreground leading-relaxed">
              Looking for a <strong>personal trainer in Munich</strong>?
              Valorform delivers 1:1 personal training in Munich backed by
              real performance testing — VO2 max, lactate threshold, body
              composition — with periodised strength, endurance and nutrition
              plans. In-person across Munich (Bogenhausen, Englischer Garten,
              Olympiapark, Isar) or fully online.
            </p>
          </section>

          <section className="mb-10">
            <h2 className="text-3xl font-bold mb-4 text-foreground">FAQ — Personal Training München</h2>
            <Accordion type="single" collapsible className="w-full">
              {faqs.map((f, i) => (
                <AccordionItem key={i} value={`ptm-${i}`}>
                  <AccordionTrigger className="text-left">{f.q}</AccordionTrigger>
                  <AccordionContent className="text-muted-foreground">{f.a}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </section>

          <Card className="bg-card border-primary border-2">
            <CardContent className="p-8 text-center">
              <h2 className="text-2xl md:text-3xl font-bold mb-3 text-primary">
                Starte dein Personal Training in München
              </h2>
              <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
                Buche eine unverbindliche Leistungsdiagnostik und wir bauen
                deinen 1:1 Trainingsplan darauf auf.
              </p>
              <div className="flex flex-wrap gap-3 justify-center">
                <Button asChild size="lg" className="shadow-accent-glow">
                  <Link to="/services/evaluation">Leistungsdiagnostik buchen</Link>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <Link to="/view-plans">Alle Coaching-Pläne</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </article>
      </main>

      <ScrollToTop />
      <Footer />
    </div>
  );
}
