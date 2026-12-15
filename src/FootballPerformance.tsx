import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { SEO } from "@/components/SEO";

const FootballPerformance = () => {
  return (
    <div className="min-h-screen bg-background">
      <SEO 
        title="Fußball Individualtraining München | Athletik & Performance | Valorform"
        description="Wissenschaftlich fundiertes Fußball-Individualtraining in München. Optimiere Sprintfähigkeit, Laktatstresstoleranz und Richtungswechsel mit Profi-Diagnostik."
        path="/football-performance"
      />
      <Navigation />
      
      {/* Hero Layout Portal */}
      <main id="main-content" className="container mx-auto max-w-5xl px-4 py-24 mt-10">
        <header className="mb-16 border-b border-border/60 pb-10">
          <span className="text-primary font-bold uppercase tracking-widest text-sm bg-primary/10 px-3 py-1 rounded-full">
            Cornerstone Pillar Resource
          </span>
          <h1 className="text-4xl md:text-7xl font-extrabold text-foreground mt-4 mb-6 leading-tight">
            Modernes Fußball-Individualtraining & Leistungsdiagnostik in München
          </h1>
          <p className="text-xl md:text-2xl text-muted-foreground leading-relaxed max-w-4xl">
            Warum klassisches Mannschaftstraining nicht ausreicht, um dein volles Potenzial auf dem Platz auszuschöpfen. Ein sportwissenschaftlicher Leitfaden für ambitionierte Amateure, Jugendtalente und Profis [local].
          </p>
        </header>

        {/* E-E-A-T Authority Framework */}
        <section className="p-6 bg-card border border-border rounded-2xl shadow-sm mb-16 grid md:grid-cols-3 gap-6 items-center">
          <div className="md:col-span-2">
            <h3 className="text-lg font-bold text-foreground mb-1">Evidenzbasierte Trainingssteuerung</h3>
            <p className="text-sm text-muted-foreground">
              Alle Trainingsreize und Belastungsprotokolle basieren auf sportspezifischen Parametern der universitären Trainingswissenschaft. Keine generischen Fitness-Drills – reiner Fokus auf fußballspezifische Bewegungsmuster.
            </p>
          </div>
          <div className="flex flex-col gap-2 border-t md:border-t-0 md:border-l border-border/80 pt-4 md:pt-0 md:pl-6 text-xs text-muted-foreground font-medium">
            <div>✓ M.Sc. / B.Sc. Sportwissenschaften</div>
            <div>✓ Kapillare Laktat-Schwellenmessung</div>
            <div>✓ Spirometrische VO2max-Validierung</div>
          </div>
        </section>

        {/* 4-Column Core Strategy Grid */}
        <article className="space-y-16">
          
          {/* Section 1: Laktatstresstoleranz */}
          <section className="grid md:grid-cols-3 gap-8 items-start">
            <div className="md:col-span-1 md:sticky md:top-24">
              <h2 className="text-2xl md:text-3xl font-extrabold text-primary leading-tight">
                Laktatstresstoleranz im modernen Fußball
              </h2>
              <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold mt-2">
                Kapitel 1: Stoffwechsel-Konditionierung
              </p>
            </div>
            <div className="md:col-span-2 space-y-4 text-muted-foreground leading-relaxed">
              <p>
                Der moderne Fußball ist durch hochintensive, unregelmäßige Belastungsprofile geprägt. Ein Spieler absolviert pro Spiel durchschnittlich 150 bis 250 hochintensive Aktionen, darunter maximale Sprints, Richtungswechsel und Zweikämpfe. Diese Aktionen zwingen den Körper in die <strong>anaerobe Glykolyse</strong>, wodurch in kürzester Zeit große Mengen an Laktat (Milchsäure) und Wasserstoffionen im Muskelgewebe akkumulieren.
              </p>
              <h4 className="text-foreground font-bold text-lg mt-4">Das physiologische Problem der Ermüdung</h4>
              <p>
                Steigt die Laktatkonzentration über die individuelle anaerobe Schwelle (IANS), sinkt der pH-Wert im Muskel – die Muskulatur „übersäuert“. Die Folge ist ein rapider Einbruch der neuromuskulären Ansteuerung. Sprints werden langsamer, die Passgenauigkeit lässt nach und das Verletzungsrisiko steigt in den letzten 15 Minuten jeder Halbzeit drastisch an.
              </p>
              <h4 className="text-foreground font-bold text-lg mt-4">Unser sportwissenschaftlicher Lösungsansatz</h4>
              <p>
                Durch eine präzise Laktatschwellenanalyse in München ermitteln wir deine exakten Stoffwechsel-Grenzwerte [local]. Basierend auf diesen Daten programmieren wir hochspezifisches **HIIT (High-Intensity Interval Training)** und polarisierte Ausdauerblöcke. Ziel ist es nicht, Laktat zu vermeiden, sondern deinen Herzmuskel und deine Leber darauf zu trainieren, das anfallende Laktat noch *während des Spiels* in kurzen Ruhephasen (z. B. bei Spielunterbrechungen) blitzschnell abzubauen. Das Ergebnis: Du sprintest in der 90. Minute noch genauso explosiv wie in der 1. Minute.
              </p>
            </div>
          </section>

          {/* Section 2: COD & Agility */}
          <section className="grid md:grid-cols-3 gap-8 items-start pt-12 border-t border-border/40">
            <div className="md:col-span-1 md:sticky md:top-24">
              <h2 className="text-2xl md:text-3xl font-extrabold text-primary leading-tight">
                Change of Direction (COD) & Biomechanische Agilität
              </h2>
              <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold mt-2">
                Kapitel 2: Neuromuskuläre Kinematik
              </p>
            </div>
            <div className="md:col-span-2 space-y-4 text-muted-foreground leading-relaxed">
              <p>
                Lineare Sprintschnelligkeit ist auf dem Fußballplatz wertlos, wenn die Kraft bei plötzlichen Richtungswechseln (Deceleration & Cut) nicht kontrolliert abgefangen und umgeleitet werden kann. Statistiken zeigen, dass über 70 % aller Offensivaktionen durch unvorhersehbare, explosive Richtungswechsel eingeleitet werden.
              </p>
              <h4 className="text-foreground font-bold text-lg mt-4">Exzentrische Kraft als Schlüssel zur Agilität</h4>
              <p>
                Um abrupt abzustoppen und in eine neue Richtung zu beschleunigen, muss dein Körper enorme exzentrische Kräfte bewältigen. Ist die Bremskraft der Quadrizeps- und Gesäßmuskulatur zu schwach, verlängert sich der Bremsweg. Der Gegenspieler gewinnt den entscheidenden Meter Vorsprung.
              </p>
              <p>
                Unser Individualtraining in München analysiert deine Gelenkwinkel und Kraftübertragung [local]. Über plyometrische Trainingsformen und exzentrisches Krafttraining stärken wir die Sehnenstrukturen und optimieren das Zusammenspiel von Nerv und Muskel (Reaktivkraft). Du lernst, den Schwerpunkt tiefer zu legen, kinetische Energie wie eine Feder zu speichern und explosiv in eine neue Laufbahn zu katapultieren.
              </p>
            </div>
          </section>

          {/* Section 3: Verletzungsprävention */}
          <section className="grid md:grid-cols-3 gap-8 items-start pt-12 border-t border-border/40">
            <div className="md:col-span-1 md:sticky md:top-24">
              <h2 className="text-2xl md:text-3xl font-extrabold text-primary leading-tight">
                Verletzungsprophylaxe: Kreuzband & Hamstrings schützen
              </h2>
              <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold mt-2">
                Kapitel 3: Muskuläre Symmetrie
              </p>
            </div>
            <div className="md:col-span-2 space-y-4 text-muted-foreground leading-relaxed">
              <p>
                Fußball ist eine Risikosportrat für schwere Knie- und Muskelverletzungen. Typische Muskelbündelrisse in den Hamstrings (Oberschenkelrückseite) oder Risse des vorderen Kreuzbandes (ACL) entstehen fast immer ohne gegnerische Einwirkung bei harten Bremsmanövern oder Ermüdungszuständen.
              </p>
              <h4 className="text-foreground font-bold text-lg mt-4">Das H/Q-Verhältnis im Fokus</h4>
              <p>
                Ein Hauptgrund für schwere Muskelverletzungen ist ein Missverhältnis zwischen der Kraft des vorderen Oberschenkels (Quadrizeps) und der Rückseite (Hamstrings). Ist der Hamstring im Verhältnis zu schwach (H/Q-Ratio unter 60 %), kann er das Knie beim Sprinten in der Streckphase nicht ausreichend stabilisieren. Der Muskel reißt.
              </p>
              <p>
                Über computergestützte Kraftmessungen ermitteln wir deine muskulären Asymmetrien. Durch gezieltes Training (z.B. Nordic Hamstring Exercises, einbeinige Stabilitätsdrills) eliminieren wir diese Schwachstellen gezielt, bevor eine Verletzung entsteht. So sichern wir deine Kontinuität im Spielbetrieb [local].
              </p>
            </div>
          </section>

        </article>

        {/* Dynamic Conversion CTA Layout */}
        <div className="mt-20 text-center bg-primary/10 p-10 rounded-2xl border border-primary/20 shadow-inner">
          <h3 className="text-2xl md:text-3xl font-bold mb-4 text-foreground">
            Bist du bereit, deine Leistung datenbasiert zu maximieren?
          </h3>
          <p className="text-muted-foreground mb-8 max-w-2xl mx-auto text-sm md:text-base">
            Egal ob du deine Ausdauer über einen professionellen Laktattest optimieren oder deine Sprintschnelligkeit auf Profi-Niveau heben willst: Unser sportwissenschaftliches Coaching bringt dich ans Ziel [local].
          </p>
          <a href="/de/" className="inline-block bg-primary text-white font-bold px-8 py-4 rounded-xl shadow-lg hover:bg-primary/90 transition duration-200 tracking-wide">
            Jetzt kostenloses Erstgespräch anfragen
          </a>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default FootballPerformance;
