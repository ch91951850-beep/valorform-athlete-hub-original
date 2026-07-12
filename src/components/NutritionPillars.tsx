import { Card } from "@/components/ui/card";
import { ClipboardList, Apple, Utensils, TrendingUp } from "lucide-react";

const STEPS = [
  {
    icon: ClipboardList,
    label: "Step 1",
    title: "Nutrition Assessment",
    body: "We evaluate your eating habits, training demands and performance goals.",
  },
  {
    icon: Apple,
    label: "Step 2",
    title: "Individual Nutrition Strategy",
    body: "Recommendations are tailored to your energy needs, recovery requirements and competition schedule.",
  },
  {
    icon: Utensils,
    label: "Step 3",
    title: "Practical Implementation",
    body: "Simple, realistic nutrition strategies make healthy eating sustainable without unnecessary restrictions.",
  },
  {
    icon: TrendingUp,
    label: "Step 4",
    title: "Ongoing Support",
    body: "Nutrition plans evolve alongside your training and athletic development.",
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
          Performance Nutrition — Our Process
        </h2>
        <p className="text-center text-lg text-muted-foreground mb-14 max-w-3xl mx-auto">
          Individualized sports nutrition coaching in Munich — practical strategies that fit
          your training, recovery and competition schedule.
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
          Our sports nutrition coaching in Munich helps athletes improve recovery, performance
          and long-term development through individualized nutrition strategies. We focus on
          energy availability, hydration, protein intake, carbohydrate fueling, recovery
          nutrition and healthy body composition to maximize athletic performance.
        </p>
      </div>
    </section>
  );
}

export default NutritionPillars;
