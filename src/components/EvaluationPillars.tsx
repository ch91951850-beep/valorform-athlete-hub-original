import { Card } from "@/components/ui/card";
import { Gauge, BarChart3, MessageSquare, Compass } from "lucide-react";

const STEPS = [
  {
    icon: Gauge,
    label: "Step 1",
    title: "Performance Testing",
    body: "We assess speed, agility, strength, power, endurance and movement quality using objective testing methods.",
  },
  {
    icon: BarChart3,
    label: "Step 2",
    title: "Performance Analysis",
    body: "All results are analyzed to identify strengths, weaknesses and performance-limiting factors.",
  },
  {
    icon: MessageSquare,
    label: "Step 3",
    title: "Results Consultation",
    body: "Every assessment concludes with a detailed discussion explaining your results and answering your questions.",
  },
  {
    icon: Compass,
    label: "Step 4",
    title: "Individual Recommendations",
    body: "You receive practical recommendations to guide future training and athletic development.",
  },
] as const;

export function EvaluationPillars() {
  return (
    <section aria-labelledby="evaluation-steps-heading" className="py-20 px-4 bg-card/40">
      <div className="container mx-auto max-w-6xl">
        <h2
          id="evaluation-steps-heading"
          className="text-4xl md:text-5xl font-bold text-center mb-4 text-foreground"
        >
          Performance Assessment — Our Process
        </h2>
        <p className="text-center text-lg text-muted-foreground mb-14 max-w-3xl mx-auto">
          Objective athletic performance assessment in Munich — testing, analysis and
          individualized recommendations in a single session.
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
          Our athletic performance assessment in Munich evaluates speed, strength, agility,
          endurance, power and movement quality through objective performance testing. Every
          assessment includes a detailed results consultation and individualized recommendations
          to help athletes improve performance efficiently.
        </p>
      </div>
    </section>
  );
}

export default EvaluationPillars;
