import { Card } from "@/components/ui/card";
import { ClipboardList, Wrench, TrendingUp, Activity } from "lucide-react";

const STEPS = [
  {
    icon: ClipboardList,
    label: "Step 1",
    title: "Initial Performance Consultation",
    body: "We discuss your sport, goals, training history and current challenges to understand exactly where you want to improve.",
  },
  {
    icon: Wrench,
    label: "Step 2",
    title: "Individual Training Design",
    body: "Your training program is built specifically around your needs, combining strength, speed, endurance, power, agility and running mechanics in the right proportions.",
  },
  {
    icon: TrendingUp,
    label: "Step 3",
    title: "Progressive Coaching",
    body: "Training progresses as your performance improves, ensuring every session continues to challenge you while reducing injury risk.",
  },
  {
    icon: Activity,
    label: "Step 4",
    title: "Continuous Performance Monitoring",
    body: "Your development is regularly monitored so training can be adjusted whenever necessary to maximize long-term progress.",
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
          Athletic Performance Training — Our Process
        </h2>
        <p className="text-center text-lg text-muted-foreground mb-14 max-w-3xl mx-auto">
          Individualized athletic performance training in Munich — from initial consultation
          to continuous monitoring, built around your sport and goals.
        </p>
        <ol className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {STEPS.map(({ icon: Icon, label, title, body }, i) => (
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
        <p className="sr-only">
          Our athletic performance training in Munich helps football players and athletes improve
          speed, strength, endurance, agility, explosive power and running technique through
          individualized coaching. Every training program combines strength and conditioning,
          endurance conditioning, sprint training, agility development and movement coaching to
          maximize athletic performance while reducing injury risk.
        </p>
      </div>
    </section>
  );
}

export default AthleticTrainingPillars;
