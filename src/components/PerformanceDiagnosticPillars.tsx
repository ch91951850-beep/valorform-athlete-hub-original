import { Card } from "@/components/ui/card";
import { FlaskConical, LineChart, MessageSquare, Compass } from "lucide-react";

const STEPS = [
  {
    icon: FlaskConical,
    label: "Step 1",
    title: "Laboratory Performance Testing",
    body: "VO₂max and lactate diagnostics measure your physiological performance capacity under controlled conditions.",
  },
  {
    icon: LineChart,
    label: "Step 2",
    title: "Scientific Data Analysis",
    body: "Your results are evaluated to determine endurance capacity and individualized training zones.",
  },
  {
    icon: MessageSquare,
    label: "Step 3",
    title: "Results Consultation",
    body: "Every diagnostic session includes a detailed explanation of your results and what they mean for your training.",
  },
  {
    icon: Compass,
    label: "Step 4",
    title: "Individual Training Recommendations",
    body: "The diagnostic findings are translated into practical recommendations to maximize training efficiency and long-term performance.",
  },
] as const;

export function PerformanceDiagnosticPillars() {
  return (
    <section aria-labelledby="performance-diagnostic-steps-heading" className="py-20 px-4 bg-card/40">
      <div className="container mx-auto max-w-6xl">
        <h2
          id="performance-diagnostic-steps-heading"
          className="text-4xl md:text-5xl font-bold text-center mb-4 text-foreground"
        >
          Performance Diagnostics — Our Process
        </h2>
        <p className="text-center text-lg text-muted-foreground mb-14 max-w-3xl mx-auto">
          Laboratory-grade performance diagnostics in Munich — VO₂max and lactate testing
          translated into an actionable endurance training plan.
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
        <p className="sr-only">
          Our performance diagnostics in Munich include laboratory-grade VO₂max testing and
          lactate testing to determine endurance capacity and individualized training zones.
          Every performance diagnostic concludes with a detailed consultation explaining your
          results and how to apply them to future endurance training and athletic development.
        </p>
      </div>
    </section>
  );
}

export default PerformanceDiagnosticPillars;
