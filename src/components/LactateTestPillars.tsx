import { Card } from "@/components/ui/card";
import { ClipboardList, Activity, Droplet, LineChart } from "lucide-react";

const STEPS = [
  {
    icon: ClipboardList,
    label: "Step 1",
    title: "Intake & Protocol Selection",
    body: "We review your sport, training history and goals, then choose the right graded protocol on treadmill or cycle ergometer to match your event demands.",
  },
  {
    icon: Activity,
    label: "Step 2",
    title: "Graded Step Test",
    body: "Workload increases every 3–4 minutes while we monitor heart rate, RPE and pace or power output under standardized lab conditions.",
  },
  {
    icon: Droplet,
    label: "Step 3",
    title: "Fingertip Blood Sampling",
    body: "Tiny capillary blood samples at the end of each stage give us the full lactate curve so we can pinpoint LT1 (aerobic) and LT2 (anaerobic) thresholds.",
  },
  {
    icon: LineChart,
    label: "Step 4",
    title: "Personalized Training Zones",
    body: "You leave with heart-rate, pace and power zones based on your real physiology — plus a clear plan to raise both thresholds in the next training block.",
  },
] as const;

export function LactateTestPillars() {
  return (
    <section aria-labelledby="lactate-steps-heading" className="py-20 px-4 bg-card/40">
      <div className="container mx-auto max-w-6xl">
        <h2
          id="lactate-steps-heading"
          className="text-4xl md:text-5xl font-bold text-center mb-4 text-foreground"
        >
          Your Lactate Threshold Test: What To Expect
        </h2>
        <p className="text-center text-lg text-muted-foreground mb-14 max-w-3xl mx-auto">
          Lactate testing in Munich turns training zones from guesswork into science — with
          protocol-specific data for runners, cyclists, footballers and triathletes.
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

export default LactateTestPillars;
