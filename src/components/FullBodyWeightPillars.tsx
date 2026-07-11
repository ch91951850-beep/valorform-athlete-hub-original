import { Card } from "@/components/ui/card";
import { ClipboardList, Scale, LineChart } from "lucide-react";

const STEPS = [
  {
    icon: ClipboardList,
    label: "Step 1",
    title: "Intake & Goal Setting",
    body: "We review your health history, training load and body-composition goals so the session is focused on the numbers that matter most to you.",
  },
  {
    icon: Scale,
    label: "Step 2",
    title: "Precision Weigh-In & Body Composition",
    body: "Medical-grade scales and bioelectrical impedance capture total body weight, fat mass, lean mass, hydration status and metabolic baseline in one quick scan.",
  },
  {
    icon: LineChart,
    label: "Step 3",
    title: "Report & Action Plan",
    body: "You leave with a clear breakdown of your full body weight profile, trend targets and a nutrition or training plan to move each metric in the right direction.",
  },
] as const;

export function FullBodyWeightPillars() {
  return (
    <section aria-labelledby="full-body-weight-steps-heading" className="py-20 px-4 bg-card/40">
      <div className="container mx-auto max-w-6xl">
        <h2
          id="full-body-weight-steps-heading"
          className="text-4xl md:text-5xl font-bold text-center mb-4 text-foreground"
        >
          Your Full Body Weight Assessment: What To Expect
        </h2>
        <p className="text-center text-lg text-muted-foreground mb-14 max-w-3xl mx-auto">
          Full body weight testing in Munich goes far beyond the bathroom scale — we measure
          body composition, track trends and turn every number into a clear fitness plan.
        </p>
        <ol className="grid md:grid-cols-3 gap-6">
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
      </div>
    </section>
  );
}

export default FullBodyWeightPillars;
