import { Card } from "@/components/ui/card";
import { ClipboardList, Activity, BarChart3 } from "lucide-react";
import { useTranslation } from "react-i18next";

export function TestingDayTimeline() {
  const { t } = useTranslation();
  const STEPS = [
    { icon: ClipboardList, label: t("testingDay.step1Label"), title: t("testingDay.step1Title"), body: t("testingDay.step1Body") },
    { icon: Activity, label: t("testingDay.step2Label"), title: t("testingDay.step2Title"), body: t("testingDay.step2Body") },
    { icon: BarChart3, label: t("testingDay.step3Label"), title: t("testingDay.step3Title"), body: t("testingDay.step3Body") },
  ];
  return (
    <section aria-labelledby="testing-day-heading" className="py-20 px-4 bg-card/40">
      <div className="container mx-auto max-w-5xl">
        <h2 id="testing-day-heading" className="text-4xl md:text-5xl font-bold text-center mb-4 text-foreground">
          {t("testingDay.heading")}
        </h2>
        <p className="text-center text-lg text-muted-foreground mb-14 max-w-3xl mx-auto">
          {t("testingDay.subtitle")}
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
