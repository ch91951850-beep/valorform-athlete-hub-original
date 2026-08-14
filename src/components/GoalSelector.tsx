import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Zap, Activity, LineChart, Apple, ArrowRight } from "lucide-react";

export function GoalSelector() {
  const { t } = useTranslation();

  const GOALS = [
    {
      icon: Zap,
      title: t("goalSelector.goal1"),
      to: "/services/football-training",
      color: "var(--goal-1)",
    },
    {
      icon: Activity,
      title: t("goalSelector.goal2"),
      to: "/categories/athletic-training",
      color: "var(--goal-2)",
    },
    {
      icon: LineChart,
      title: t("goalSelector.goal3"),
      to: "/services/gym-training",
      color: "var(--goal-3)",
    },
    {
      icon: Apple,
      title: t("goalSelector.goal4"),
      to: "/services/nutrition",
      color: "var(--goal-4)",
    },
  ] as const;

  return (
    <section aria-labelledby="goal-selector-heading" className="py-16 px-4 bg-background">
      <div className="container mx-auto max-w-6xl">
        <h2
          id="goal-selector-heading"
          className="text-2xl sm:text-3xl md:text-4xl font-bold text-center mb-3 text-foreground [hyphens:none] [overflow-wrap:break-word]"
        >
          {t("goalSelector.heading")}
        </h2>
        <p className="text-center text-base text-muted-foreground mb-12 max-w-2xl mx-auto break-words">
          {t("goalSelector.subheading")}
        </p>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-5">
          {GOALS.map(({ icon: Icon, title, to, color }) => (
            <Link
              key={to}
              to={to}
              className="group relative block pt-4 focus-visible:outline-none"
              style={{ ["--goal" as string]: color }}
            >
              {/* folder tab */}
              <span
                aria-hidden="true"
                className="absolute left-0 top-0 h-6 w-1/2 rounded-t-xl transition-all duration-300 group-hover:w-[60%]"
                style={{ backgroundColor: "hsl(var(--goal))" }}
              />
              <div
                className="relative flex h-full min-h-[340px] flex-col items-center rounded-xl rounded-tl-none border border-border/40 p-6 text-center shadow-lg transition-all duration-300 group-hover:-translate-y-1 group-focus-visible:ring-2 group-focus-visible:ring-[hsl(var(--goal))]"
                style={{
                  backgroundColor: "hsl(var(--goal-surface))",
                  boxShadow: "0 18px 40px -20px hsl(var(--goal) / 0.55)",
                }}
              >
                <span
                  className="mt-4 mb-8 inline-flex h-20 w-20 items-center justify-center rounded-full transition-transform duration-300 group-hover:scale-110"
                  style={{ backgroundColor: "hsl(var(--goal) / 0.12)" }}
                >
                  <Icon
                    className="h-10 w-10"
                    style={{ color: "hsl(var(--goal))" }}
                    aria-hidden="true"
                  />
                </span>

                <p className="mb-auto text-base sm:text-lg font-bold leading-snug text-foreground text-balance [hyphens:none] [overflow-wrap:break-word] [word-break:normal]">
                  {title}
                </p>

                <span
                  className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-md px-4 py-2 text-sm font-semibold transition-transform duration-300 group-hover:scale-[1.03]"
                  style={{
                    backgroundColor: "hsl(var(--goal))",
                    color: "hsl(var(--goal-foreground))",
                  }}
                >
                  {t("goalSelector.cta")}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export default GoalSelector;
