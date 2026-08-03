import { useParams, Link } from "react-router-dom";
import { HAAR_RADIUS_GEMEINDEN } from "@/data/locationsData";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { SEO } from "@/components/SEO";

const RegionalAthletic = () => {
  const { locationSlug } = useParams<{ locationSlug: string }>();
  const loc = HAAR_RADIUS_GEMEINDEN.find(g => g.slug === locationSlug) || HAAR_RADIUS_GEMEINDEN[0];

  return (
    <div className="min-h-screen bg-background">
      <SEO 
        title={`Athletik Training ${loc.name} | Performance Coaching | Valorform`}
        description={`Wissenschaftlich fundiertes Athletiktraining in ${loc.name} (${loc.postalCode}) für ambitionierte Sportler. Nur ${loc.distance} von unserem Hauptzentrum in Haar entfernt.`}
        path={`/athletic-training/${loc.slug}`}
      />
      <Navigation />
      <main className="container mx-auto max-w-4xl px-4 py-24 mt-10">
        <h1 className="text-4xl md:text-6xl font-bold text-foreground mb-6">
          Athletik Training für Athleten aus {loc.name}
        </h1>
        <div className="bg-muted/40 p-4 rounded-lg mb-8 border border-border text-sm text-muted-foreground">
          📍 <strong>Einzugsgebiet & Erreichbarkeit:</strong> Für Sportler aus {loc.name} ({loc.postalCode}) und nahegelegenen Orientierungspunkten wie {loc.landmarks.join(" oder ")} ist unser Hauptstützpunkt in Haar in nur {loc.distance} erreichbar.
        </div>
        <p className="text-xl text-muted-foreground mb-12 leading-relaxed">
          Standard-Fitnesstraining bringt dich nicht weiter, wenn du im Wettkampf dominieren willst. Unser sportwissenschaftliches Athletiktraining ist perfekt optimiert für leistungsorientierte Sportler aus der Region {loc.name}.
        </p>
        <section className="grid md:grid-cols-2 gap-8 mb-16">
          <div className="p-6 bg-card rounded-lg border border-border">
            <h2 className="text-2xl font-bold text-primary mb-3">Explosivkraft & Speed</h2>
            <p className="text-muted-foreground">Maximale Aktivierung deiner Fast-Twitch-Muskelfasern für einen explosiven Antritt auf dem Platz.</p>
          </div>
          <div className="p-6 bg-card rounded-lg border border-border">
            <h2 className="text-2xl font-bold text-primary mb-3">Verletzungsprophylaxe</h2>
            <p className="text-muted-foreground">Gezielter Ausgleich muskulärer Dysbalanzen zum Schutz von Sehnen und Gelenken während intensiver Trainingsblöcke.</p>
          </div>
        </section>
        <div className="text-center bg-accent/10 p-8 rounded-xl border border-accent/20">
          <h3 className="text-2xl font-bold mb-4">Bringe deine Performance auf das nächste Level</h3>
            <a href="/" className="inline-block bg-primary text-white font-bold px-8 py-3 rounded-lg shadow-md hover:bg-primary/90 transition-colors">Jetzt kostenlose Leistungsanalyse buchen</a>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default RegionalAthletic;
