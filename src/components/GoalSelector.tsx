import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Card } from "@/components/ui/card";
import { Zap, Activity, LineChart, Apple, ArrowRight } from "lucide-react";

export function GoalSelector() {
  const { t } = useTranslation();

  const GOALS = [
    {
      icon: Zap,
      title: t("goalSelector.goal1"),
      to: "/services/football-training",
      accent: "from-orange-500/20 to-orange-500/5",
      border: "hover:border-orange-500/50",
    },
    {
      icon: Activity,
      title: t("goalSelector.goal2"),
      to: "/categories/athletic-training",
      accent: "from-emerald-500/20 to-emerald-500/5",
      border: "hover:border-emerald-500/50",
    },
    {
      icon: LineChart,
      title: t("goalSelector.goal3"),
      to: "/services/gym-training",
      accent: "from-primary/20 to-primary/5",
      border: "hover:border-primary/50",
    },
    {
      icon: Apple,
      title: t("goalSelector.goal4"),
      to: "/services/nutrition",
      accent: "from-amber-500/20 to-amber-500/5",
      border: "hover:border-amber-500/50",
    },
  ] as const;

  return (
    <section aria-labelledby="goal-selector-heading" className="py-16 px-4 bg-background">
      <div className="container mx-auto max-w-6xl">
        <h2
          id="goal-selector-heading"
          className="text-2xl sm:text-3xl md:text-4xl font-bold text-center mb-3 text-foreground break-words hyphens-auto"
        >
          {t("goalSelector.heading")}
        </h2>
        <p className="text-center text-base text-muted-foreground mb-10 max-w-2xl mx-auto break-words">
          {t("goalSelector.subheading")}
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
                  <p className="text-base font-semibold text-foreground leading-snug mb-3 break-words hyphens-auto">{title}</p>
                  <span className="inline-flex items-center text-sm text-primary font-medium group-hover:gap-2 gap-1 transition-all">
                    {t("goalSelector.cta")} <ArrowRight className="h-4 w-4" aria-hidden="true" />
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
