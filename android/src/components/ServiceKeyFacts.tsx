import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Card, CardContent } from "@/components/ui/card";
import { useCurrencyFormat } from "@/hooks/useCurrencyFormat";
import { SERVICE_FACTS, type FactKey } from "@/data/serviceFacts";
import type { FaqItem } from "@/components/ServiceFaq";

function usePriceText(service: FactKey): string | null {
  const { t } = useTranslation();
  const { formatPrice } = useCurrencyFormat();
  const fact = SERVICE_FACTS[service];
  if (fact.price) return t("facts.perAppointment", { price: formatPrice(fact.price) });
  if (fact.priceFrom) return t("facts.fromPerSession", { price: formatPrice(fact.priceFrom) });
  return null;
}

/** The questions every key service page answers: cost, health insurance, who it is worth it for. */
export function useCoreFaqs(service: FactKey): FaqItem[] {
  const { t } = useTranslation();
  const { formatPrice } = useCurrencyFormat();
  const fact = SERVICE_FACTS[service];
  const base = `facts.items.${service}`;
  const price = formatPrice(fact.price ?? fact.priceFrom ?? 0);
  return [
    ...(fact.costFaq ? [{ q: t(`${base}.costQ`), a: t(`${base}.costA`, { price }) }] : []),
    { q: t(`${base}.insuranceQ`), a: t("facts.insuranceA") },
    { q: t(`${base}.worthQ`), a: t(`${base}.worthA`) },
  ];
}

/** Duration, price and what is included, in plain text that stays in the page source. */
export function ServiceKeyFacts({ service }: { service: FactKey }) {
  const { t } = useTranslation();
  const fact = SERVICE_FACTS[service];
  const priceText = usePriceText(service);
  const included = t(`facts.items.${service}.included`, { returnObjects: true }) as string[];
  return (
    <section aria-labelledby="key-facts" className="px-4 pt-12">
      <div className="mx-auto max-w-4xl">
        <h2 id="key-facts" className="text-3xl font-bold mb-6 text-foreground">{t("facts.title")}</h2>
        <Card className="bg-card border-border">
          <CardContent className="p-6 grid gap-6 md:grid-cols-2">
            <dl className="space-y-4">
              {fact.durationMinutes !== null ? (
                <div>
                  <dt className="text-sm text-muted-foreground">{t("facts.duration")}</dt>
                  <dd className="text-xl font-semibold text-foreground">
                    {t("facts.minutes", { value: fact.durationMinutes })}
                  </dd>
                </div>
              ) : null}
              <div>
                <dt className="text-sm text-muted-foreground">{t("facts.price")}</dt>
                <dd className="text-xl font-semibold text-foreground">
                  {priceText ?? (
                    <>
                      {t("facts.plansPrice")}{" "}
                      <Link to="/view-plans" className="text-primary underline underline-offset-4 text-base">{t("facts.plansLink")}</Link>
                    </>
                  )}
                </dd>
              </div>
            </dl>
            <div>
              <h3 className="text-xl font-semibold text-primary mb-2">{t("facts.included")}</h3>
              <ul className="list-disc pl-5 space-y-1 text-muted-foreground leading-relaxed">
                {included.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
