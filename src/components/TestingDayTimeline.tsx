import { Card } from "@/components/ui/card";
import { ClipboardList, Activity, BarChart3 } from "lucide-react";

const STEPS = [
  {
    icon: ClipboardList,
    label: "Step 1",
    title: "Physiological Baseline Assessment",
    body: "Setting up equipment, calibrating sensors and tracking body metrics (HR, weight, composition).",
  },
  {
    icon: Activity,
    label: "Step 2",
    title: "Graded Exercise Threshold Protocol",
    body: "The active running or cycling test to measure real-time lactate accumulation and VO₂ data.",
  },
  {
    icon: BarChart3,
    label: "Step 3",
    title: "Performance Data Consultation",
    body: "Sitting down to interpret your personalized metabolic charts and training zones, plus next steps.",
  },
] as const;

export function TestingDayTimeline() {
  return (
    <section aria-labelledby="testing-day-heading" className="py-20 px-4 bg-card/40">
      <div className="container mx-auto max-w-5xl">
        <h2 id="testing-day-heading" className="text-4xl md:text-5xl font-bold text-center mb-4 text-foreground">
          Your Testing Day: What To Expect
        </h2>
        <p className="text-center text-lg text-muted-foreground mb-14 max-w-3xl mx-auto">
          Lactate threshold testing for runners and cyclists, VO₂ max diagnostics and athletic
          performance coaching — here's exactly how your testing day flows.
        </p>
        <ol className="relative grid md:grid-cols-3 gap-8 md:gap-6">
          <div
            aria-hidden="true"
            className="hidden md:block absolute top-12 left-[16.66%] right-[16.66%] h-0.5 bg-gradient-to-r from-primary/30 via-primary to-primary/30"
          />
          {STEPS.map(({ icon: Icon, label, title, body }, i) => (
            <li key={i} className="relative">
              <Card className="p-6 h-full text-center bg-gradient-to-br from-card to-primary/5 border-border/40 hover:border-primary/50 transition-all">
                <div className="relative z-10 w-16 h-16 mx-auto mb-5 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-lg shadow-primary/30">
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

export default TestingDayTimeline;
