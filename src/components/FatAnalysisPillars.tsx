import { Card } from "@/components/ui/card";
import { Ruler, BookOpen, ClipboardList, LineChart } from "lucide-react";

const STEPS = [
  {
    icon: Ruler,
    label: "Step 1",
    title: "Comprehensive Measurement",
    body: "We analyze body weight, body fat percentage, muscle mass, skeletal muscle, body water, visceral fat, subcutaneous fat, bone mass, protein percentage, BMI, metabolic age and physique rating.",
  },
  {
    icon: BookOpen,
    label: "Step 2",
    title: "Data Interpretation",
    body: "Every measurement is explained so you understand what the numbers actually mean for your athletic performance.",
  },
  {
    icon: ClipboardList,
    label: "Step 3",
    title: "Individual Recommendations",
    body: "Based on your results, we provide practical recommendations regarding nutrition, training and body composition goals.",
  },
  {
    icon: LineChart,
    label: "Step 4",
    title: "Progress Monitoring",
    body: "Regular reassessments allow objective tracking of physical development over time.",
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
          Body Composition Analysis — Our Process
        </h2>
        <p className="text-center text-lg text-muted-foreground mb-14 max-w-3xl mx-auto">
          Precise body composition analysis in Munich — from full-metric measurement to
          long-term progress monitoring.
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
          Our body composition analysis in Munich measures body fat percentage, muscle mass,
          skeletal muscle, visceral fat, body water, bone mass, BMI, metabolic age, protein
          percentage and physique rating. These objective measurements help athletes optimize
          nutrition, monitor development and improve long-term athletic performance.
        </p>
      </div>
    </section>
  );
}

export default FatAnalysisPillars;
