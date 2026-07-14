import { Card } from "@/components/ui/card";
import { FlaskConical, LineChart, MessageSquare, Compass } from "lucide-react";
import { useTranslation } from "react-i18next";

const ICONS = [FlaskConical, LineChart, MessageSquare, Compass];

export function PerformanceDiagnosticPillars() {
  const { t } = useTranslation();
  const items = t("servicePillars.performanceDiagnostic.items", { returnObjects: true }) as {
    label: string;
    title: string;
    body: string;
  }[];

  return (
    <section aria-labelledby="performance-diagnostic-steps-heading" className="py-20 px-4 bg-card/40">
      <div className="container mx-auto max-w-6xl">
        <h2 id="performance-diagnostic-steps-heading" className="text-4xl md:text-5xl font-bold text-center mb-4 text-foreground">
          {t("servicePillars.performanceDiagnostic.heading")}
        </h2>
        <p className="text-center text-lg text-muted-foreground mb-14 max-w-3xl mx-auto">
          {t("servicePillars.performanceDiagnostic.sub")}
        </p>
        <ol className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {items.map((step, i) => {
            const Icon = ICONS[i] ?? ICONS[0];
            return (
              <li key={i}>
                <Card className="p-6 h-full text-center bg-gradient-to-br from-card to-primary/5 border-border/40 hover:border-primary/50 transition-all">
                  <div className="w-16 h-16 mx-auto mb-5 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-lg shadow-primary/30">
                    <Icon className="h-7 w-7" aria-hidden="true" />
                  </div>
                  <p className="text-xs uppercase tracking-wider text-primary font-bold mb-2">{step.label}</p>
                  <h3 className="text-lg font-bold text-foreground mb-3">{step.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{step.body}</p>
                </Card>
              </li>
            );
          })}
        </ol>
        <p className="sr-only">{t("servicePillars.performanceDiagnostic.srOnly")}</p>
      </div>
    </section>
  );
}

export default PerformanceDiagnosticPillars;
