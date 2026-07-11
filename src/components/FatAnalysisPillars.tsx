import { Card } from "@/components/ui/card";
import { ClipboardList, Ruler, LineChart } from "lucide-react";

const STEPS = [
  {
    icon: ClipboardList,
    label: "Step 1",
    title: "Intake & Baseline Metrics",
    body: "Health screening, hydration check and baseline measurements (weight, height, girths) so every follow-up sits on a reliable, repeatable foundation.",
  },
  {
    icon: Ruler,
    label: "Step 2",
    title: "Multi-Method Body Fat Measurement",
    body: "7-site skinfold calipers cross-referenced with bioelectrical impedance and circumference data — accuracy within ±2% of DEXA gold standard.",
  },
  {
    icon: LineChart,
    label: "Step 3",
    title: "Results & Nutrition Roadmap",
    body: "Personal report with fat mass, lean mass and visceral trends, plus a clear nutrition and training roadmap to hit your next composition target.",
  },
] as const;

export function FatAnalysisPillars() {
  return (
    <section aria-labelledby="fat-analysis-steps-heading" className="py-20 px-4 bg-card/40">
      <div className="container mx-auto max-w-6xl">
        <h2
          id="fat-analysis-steps-heading"
          className="text-4xl md:text-5xl font-bold text-center mb-4 text-foreground"
        >
          Your Body Fat Analysis: What To Expect
        </h2>
        <p className="text-center text-lg text-muted-foreground mb-14 max-w-3xl mx-auto">
          Precise body composition testing in Munich — skinfold calipers, bioimpedance and
          circumference metrics combined into one accurate, actionable report.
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

export default FatAnalysisPillars;
