import { Card } from "@/components/ui/card";
import { ClipboardList, Gauge, Zap, LineChart } from "lucide-react";

const STEPS = [
  {
    icon: ClipboardList,
    label: "Step 1",
    title: "Goal & Sport Profiling",
    body: "We define the physical qualities your sport actually rewards — endurance, power, speed, repeat-sprint ability — so the diagnostic targets the metrics that move the needle.",
  },
  {
    icon: Gauge,
    label: "Step 2",
    title: "Aerobic & Metabolic Testing",
    body: "VO2 max, lactate thresholds and heart-rate response are measured under lab conditions to map your engine and identify the exact zones you need to train in.",
  },
  {
    icon: Zap,
    label: "Step 3",
    title: "Strength, Power & Speed Metrics",
    body: "Jump tests, sprint splits and strength benchmarks quantify explosive output and neuromuscular readiness — the qualities that separate good from elite.",
  },
  {
    icon: LineChart,
    label: "Step 4",
    title: "Data-Driven Training Plan",
    body: "All numbers converge into one report with training zones, priorities and a periodized plan — plus a retest date so progress stays objective, not guessed.",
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
          The 4 Pillars of a Full Performance Diagnostic
        </h2>
        <p className="text-center text-lg text-muted-foreground mb-14 max-w-3xl mx-auto">
          A complete sports performance diagnostic in Munich — aerobic, metabolic, strength and
          speed testing combined into one actionable training blueprint.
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

export default PerformanceDiagnosticPillars;
