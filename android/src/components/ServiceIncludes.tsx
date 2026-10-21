import { Card, CardContent } from "@/components/ui/card";
import { Check } from "lucide-react";
import { useTranslation } from "react-i18next";

const SLUGS = [
  "body-composition",
  "evaluation",
  "fat-analysis",
  "full-body-weight",
  "lactate-vo2",
  "lactate-test",
  "vo2-max",
  "performance-diagnostic",
  "football-training",
  "athletic-training",
  "team-training",
] as const;

type Slug = (typeof SLUGS)[number];

export const ServiceIncludes = ({ slug }: { slug: Slug | string }) => {
  const { t } = useTranslation();
  if (!SLUGS.includes(slug as Slug)) return null;
  const bullets = t(`serviceIncludes.${slug}.bullets`, { returnObjects: true }) as string[];
  if (!Array.isArray(bullets)) return null;
  return (
    <Card className="bg-card border-border mb-8">
      <CardContent className="p-8">
        <h2 className="text-2xl font-bold text-foreground mb-4">{t("serviceIncludes.title")}</h2>
        <ul className="space-y-3">
          {bullets.map((b) => (
            <li key={b} className="flex items-start gap-3 text-muted-foreground">
              <Check className="h-5 w-5 text-primary mt-0.5 shrink-0" />
              <span>{b}</span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
};
