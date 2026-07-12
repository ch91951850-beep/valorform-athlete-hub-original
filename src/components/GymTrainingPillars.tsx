import { Card } from "@/components/ui/card";
import { Activity, Dumbbell, Zap, TrendingUp } from "lucide-react";

const STEPS = [
  {
    icon: Activity,
    label: "Step 1",
    title: "Movement Evaluation",
    body: "We identify movement limitations, weaknesses and performance priorities before training begins.",
  },
  {
    icon: Dumbbell,
    label: "Step 2",
    title: "Individual Strength Program",
    body: "Every gym program is tailored to your sport, age, experience and performance goals.",
  },
  {
    icon: Zap,
    label: "Step 3",
    title: "Performance-Focused Training",
    body: "Training emphasizes strength, power, mobility, injury resilience and movement efficiency.",
  },
  {
    icon: TrendingUp,
    label: "Step 4",
    title: "Progressive Overload",
    body: "Programs are continuously adjusted to ensure long-term improvement and consistent athletic development.",
  },
] as const;

export function GymTrainingPillars() {
  return (
    <section aria-labelledby="gym-training-steps-heading" className="py-20 px-4 bg-card/40">
      <div className="container mx-auto max-w-6xl">
        <h2
          id="gym-training-steps-heading"
          className="text-4xl md:text-5xl font-bold text-center mb-4 text-foreground"
        >
          Athletic Strength &amp; Gym Training — Our Process
        </h2>
        <p className="text-center text-lg text-muted-foreground mb-14 max-w-3xl mx-auto">
          Individualized athletic gym training in Munich — built around movement quality,
          strength and long-term athletic development.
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
          Our athletic gym training in Munich focuses on strength and conditioning, explosive
          power, injury prevention, mobility and athletic development. Individualized gym
          programs help football players and athletes improve sprint performance, acceleration,
          jumping ability, change of direction and overall sports performance.
        </p>
      </div>
    </section>
  );
}

export default GymTrainingPillars;
