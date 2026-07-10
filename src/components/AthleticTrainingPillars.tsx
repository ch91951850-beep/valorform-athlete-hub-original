import { Card } from "@/components/ui/card";
import { HeartPulse, Dumbbell, Zap, Footprints } from "lucide-react";

const PILLARS = [
  {
    icon: HeartPulse,
    label: "Pillar 1",
    title: "Endurance Conditioning",
    body: "Zone-based aerobic and threshold work that raises your lactate ceiling so you sustain higher outputs for longer without burning out.",
  },
  {
    icon: Dumbbell,
    label: "Pillar 2",
    title: "Strength & Fitness Foundation",
    body: "Full-body strength, mobility and work-capacity training that armors joints, corrects imbalances and builds the engine every sport needs.",
  },
  {
    icon: Zap,
    label: "Pillar 3",
    title: "Speed, Power & Agility",
    body: "Sprint mechanics, plyometrics and change-of-direction drills that convert raw strength into explosive, on-field acceleration.",
  },
  {
    icon: Footprints,
    label: "Pillar 4",
    title: "Running Technique & Gait",
    body: "Video-analysed running form, cadence and foot-strike coaching that improves economy, reduces injury risk and unlocks free speed.",
  },
] as const;

export function AthleticTrainingPillars() {
  return (
    <section aria-labelledby="athletic-pillars-heading" className="py-20 px-4 bg-card/40">
      <div className="container mx-auto max-w-6xl">
        <h2
          id="athletic-pillars-heading"
          className="text-4xl md:text-5xl font-bold text-center mb-4 text-foreground"
        >
          The 4 Pillars of Athletic Performance Training
        </h2>
        <p className="text-center text-lg text-muted-foreground mb-14 max-w-3xl mx-auto">
          Athletic training in Munich built around endurance, strength, speed and running
          technique — the four science-backed pillars every athlete needs to move faster,
          last longer and stay injury-free.
        </p>
        <ol className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {PILLARS.map(({ icon: Icon, label, title, body }, i) => (
            <li key={i}>
              <Card className="p-6 h-full text-center bg-gradient-to-br from-card to-primary/5 border-border/40 hover:border-primary/50 transition-all">
                <div className="w-16 h-16 mx-auto mb-5 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-lg shadow-primary/30">
                  <Icon className="h-7 w-7" aria-hidden="true" />
                </div>
                <p className="text-xs uppercase tracking-wider text-primary font-bold mb-2">
                  {label}
                </p>
                <h3 className="text-lg font-bold text-foreground mb-3">{title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{body}</p>
              </Card>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export default AthleticTrainingPillars;
