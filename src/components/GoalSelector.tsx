import { Link } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Zap, Activity, LineChart, Apple, ArrowRight } from "lucide-react";

const GOALS = [
  {
    icon: Zap,
    title: "I want to get faster & more agile on the football field",
    to: "/services/football-training",
    accent: "from-orange-500/20 to-orange-500/5",
    border: "hover:border-orange-500/50",
  },
  {
    icon: Activity,
    title: "I want to unlock my endurance thresholds & metabolic data",
    to: "/categories/athletic-training",
    accent: "from-emerald-500/20 to-emerald-500/5",
    border: "hover:border-emerald-500/50",
  },
  {
    icon: LineChart,
    title: "I need data-driven body analysis & personal coaching",
    to: "/services/gym-training",
    accent: "from-primary/20 to-primary/5",
    border: "hover:border-primary/50",
  },
  {
    icon: Apple,
    title: "I want to optimize my athletic fueling & dietary strategies",
    to: "/services/nutrition",
    accent: "from-amber-500/20 to-amber-500/5",
    border: "hover:border-amber-500/50",
  },
] as const;

export function GoalSelector() {
  return (
    <section aria-labelledby="goal-selector-heading" className="py-16 px-4 bg-background">
      <div className="container mx-auto max-w-6xl">
        <h2
          id="goal-selector-heading"
          className="text-3xl md:text-4xl font-bold text-center mb-3 text-foreground"
        >
          What is your primary performance goal?
        </h2>
        <p className="text-center text-base text-muted-foreground mb-10 max-w-2xl mx-auto">
          Pick a path — we route you to the right Munich-based program.
        </p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {GOALS.map(({ icon: Icon, title, to, accent, border }) => (
            <Link
              key={to}
              to={to}
              className="group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-xl"
            >
              <Card
                className={`h-full p-6 bg-gradient-to-br ${accent} border-border/40 ${border} transition-all duration-300 group-hover:-translate-y-1 group-hover:shadow-xl flex flex-col justify-between min-h-[200px]`}
              >
                <Icon className="h-9 w-9 text-primary mb-4" aria-hidden="true" />
                <div>
                  <p className="text-base font-semibold text-foreground leading-snug mb-3">{title}</p>
                  <span className="inline-flex items-center text-sm text-primary font-medium group-hover:gap-2 gap-1 transition-all">
                    Explore <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export default GoalSelector;
