import { Card } from "@/components/ui/card";
import { ClipboardList, Utensils, Repeat, LineChart } from "lucide-react";

const STEPS = [
  {
    icon: ClipboardList,
    label: "Step 1",
    title: "Nutrition Intake & Body Composition",
    body: "We map training load, body composition, food preferences and medical history so your plan reflects your real life — not a generic macro calculator.",
  },
  {
    icon: Utensils,
    label: "Step 2",
    title: "Personalized Meal & Macro Plan",
    body: "Calories, protein, carbs and fats are periodized around your training week — with meal templates that fit your schedule, budget and taste.",
  },
  {
    icon: Repeat,
    label: "Step 3",
    title: "Weekly Coaching & Adjustments",
    body: "1:1 check-ins in Munich or online keep the plan honest — we adjust intake based on weight trends, energy, sleep and training performance.",
  },
  {
    icon: LineChart,
    label: "Step 4",
    title: "Retest & Long-Term Habits",
    body: "Quarterly body-composition retests confirm progress and lock in the habits that made it happen, so results stick after the coaching block ends.",
  },
] as const;

export function NutritionPillars() {
  return (
    <section aria-labelledby="nutrition-steps-heading" className="py-20 px-4 bg-card/40">
      <div className="container mx-auto max-w-6xl">
        <h2
          id="nutrition-steps-heading"
          className="text-4xl md:text-5xl font-bold text-center mb-4 text-foreground"
        >
          The 4 Pillars of Sports Nutrition Coaching
        </h2>
        <p className="text-center text-lg text-muted-foreground mb-14 max-w-3xl mx-auto">
          Nutrition coaching in Munich built on data, personalization and accountability — for
          fat loss, muscle gain or endurance performance without gimmicks.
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

export default NutritionPillars;
