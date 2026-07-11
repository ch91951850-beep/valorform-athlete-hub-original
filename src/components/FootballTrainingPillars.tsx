import { Card } from "@/components/ui/card";
import { Footprints, Target, Zap, Brain } from "lucide-react";

const PILLARS = [
  {
    icon: Footprints,
    label: "Pillar 1",
    title: "Technique & Ball Mastery",
    body: "First touch, passing, dribbling and finishing drills refined with video feedback so every touch on the pitch is cleaner, faster and more decisive.",
  },
  {
    icon: Zap,
    label: "Pillar 2",
    title: "Speed, Agility & Repeat Sprints",
    body: "Acceleration mechanics, change-of-direction and repeat-sprint conditioning built on sport-science protocols to win the duels that decide matches.",
  },
  {
    icon: Target,
    label: "Pillar 3",
    title: "Position-Specific Tactics",
    body: "Striker, midfielder or defender — every session drills the movements, decisions and finishing patterns your position demands in a real 11-v-11 game.",
  },
  {
    icon: Brain,
    label: "Pillar 4",
    title: "Game Intelligence & Mindset",
    body: "Scanning, decision-making and pressure-management work that turns technical ability into confident, composed match performances week after week.",
  },
] as const;

export function FootballTrainingPillars() {
  return (
    <section aria-labelledby="football-pillars-heading" className="py-20 px-4 bg-card/40">
      <div className="container mx-auto max-w-6xl">
        <h2
          id="football-pillars-heading"
          className="text-4xl md:text-5xl font-bold text-center mb-4 text-foreground"
        >
          The 4 Pillars of Football Individual Coaching
        </h2>
        <p className="text-center text-lg text-muted-foreground mb-14 max-w-3xl mx-auto">
          Football individual coaching in Munich built around technique, speed, tactics
          and game intelligence — the four pillars amateur and semi-pro players need to
          dominate their league and level up every season.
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

export default FootballTrainingPillars;
