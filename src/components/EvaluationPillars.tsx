import { Card } from "@/components/ui/card";
import { ClipboardList, Activity, BarChart3, Compass } from "lucide-react";

const STEPS = [
  {
    icon: ClipboardList,
    label: "Step 1",
    title: "Health & Training History",
    body: "We start with a structured intake — injury history, current training, sport-specific goals and lifestyle — so the assessment focuses on what actually matters for you.",
  },
  {
    icon: Activity,
    label: "Step 2",
    title: "Movement & Physical Screen",
    body: "Functional movement, mobility, strength balance and posture are screened head-to-toe to spot weak links, asymmetries and injury risks before they cost you performance.",
  },
  {
    icon: BarChart3,
    label: "Step 3",
    title: "Baseline Metrics & Body Composition",
    body: "Body composition, resting heart rate and key strength or conditioning benchmarks are recorded as your baseline — the number every future retest is measured against.",
  },
  {
    icon: Compass,
    label: "Step 4",
    title: "Personalized Action Plan",
    body: "You leave with a written report, prioritized next steps and a recommended training or testing pathway matched to your goals — not a generic template.",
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
          Your Performance Evaluation: What To Expect
        </h2>
        <p className="text-center text-lg text-muted-foreground mb-14 max-w-3xl mx-auto">
          A full sports performance assessment in Munich — movement, body composition and baseline
          metrics — so every future training block starts from real data.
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

export default EvaluationPillars;
