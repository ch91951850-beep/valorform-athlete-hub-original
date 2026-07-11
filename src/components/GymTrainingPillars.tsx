import { Card } from "@/components/ui/card";
import { ClipboardList, Dumbbell, Repeat, LineChart } from "lucide-react";

const STEPS = [
  {
    icon: ClipboardList,
    label: "Step 1",
    title: "Assessment & Goal Setting",
    body: "Movement screen, body composition and training history feed a strength & conditioning plan built around your real starting point — no cookie-cutter templates.",
  },
  {
    icon: Dumbbell,
    label: "Step 2",
    title: "Periodized Strength Blocks",
    body: "Progressive 4–6 week blocks target hypertrophy, maximum strength and power in the right order, with load and volume dialled to your recovery capacity.",
  },
  {
    icon: Repeat,
    label: "Step 3",
    title: "Weekly Coaching & Form Checks",
    body: "1:1 sessions in Munich or online video reviews keep technique clean, prevent injuries and make every rep count toward your goal.",
  },
  {
    icon: LineChart,
    label: "Step 4",
    title: "Retest & Recalibrate",
    body: "Every 8–12 weeks we retest strength, body composition and conditioning so progress is measurable and the next block is written on data, not guesswork.",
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
          The 4 Pillars of Science-Based Personal Training
        </h2>
        <p className="text-center text-lg text-muted-foreground mb-14 max-w-3xl mx-auto">
          Personal training in Munich built on assessment, periodization, coaching and retesting —
          the same framework we use for competitive athletes, scaled to your goals.
        </p>
        <ol className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {STEPS.map(({ icon: Icon, label, title, body }, i) => (
            <li key={i}>
              <Card className="p-6 h-full text-center bg-gradient-to-br from-card to-primary/5 border-border/40 hover:border-primary/50 transition-all">
                <div className="w-16 h-16 mx-auto mb-5 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-lg shadow-primary/30">
                  <Icon className="h-7 w-7" aria-hidden="true" />
                </div>
                <p className="text-xs uppercase tracking-wider text-primary font-bold mb-2">{label}</p>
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

export default GymTrainingPillars;
