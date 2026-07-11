import { Card } from "@/components/ui/card";
import { ClipboardList, Brain, Target, LineChart } from "lucide-react";

const STEPS = [
  {
    icon: ClipboardList,
    label: "Step 1",
    title: "Mindset Intake & Profiling",
    body: "We map your sport, pressures, past setbacks and current mental patterns so coaching targets the specific blockers holding your performance back.",
  },
  {
    icon: Brain,
    label: "Step 2",
    title: "Mental Skills Training",
    body: "Focus, visualization, arousal control and self-talk are trained like physical skills — with practical drills you use in training and on match day.",
  },
  {
    icon: Target,
    label: "Step 3",
    title: "Pre-Competition Routines",
    body: "We build repeatable routines for warm-up, focus cues and pressure moments so you show up composed and consistent when it counts most.",
  },
  {
    icon: LineChart,
    label: "Step 4",
    title: "Reflection & Progress Tracking",
    body: "Session logs and monthly reviews turn subjective mindset work into measurable change — confidence, consistency and mental recovery you can see.",
  },
] as const;

export function PsychologyPillars() {
  return (
    <section aria-labelledby="psychology-steps-heading" className="py-20 px-4 bg-card/40">
      <div className="container mx-auto max-w-6xl">
        <h2
          id="psychology-steps-heading"
          className="text-4xl md:text-5xl font-bold text-center mb-4 text-foreground"
        >
          The 4 Pillars of Sport Psychology Coaching
        </h2>
        <p className="text-center text-lg text-muted-foreground mb-14 max-w-3xl mx-auto">
          Sport psychology in Munich built on assessment, mental skills, competition routines and
          reflection — the mental side of performance, coached like the physical side.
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

export default PsychologyPillars;
