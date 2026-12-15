import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Card, CardContent } from "@/components/ui/card";
import { FOOTBALL_PAGES, type FootballPageKey } from "@/lib/footballPages";

/** Links to the pages for adult amateur footballers; `current` leaves out the page being viewed. */
export function FootballAmateurLinks({ current }: { current?: FootballPageKey }) {
  const { t } = useTranslation();
  const pages = FOOTBALL_PAGES.filter((p) => p.key !== current);
  return (
    <section aria-labelledby="football-amateur-links" className="py-16 px-4">
      <div className="mx-auto max-w-5xl">
        <h2 id="football-amateur-links" className="text-3xl font-bold text-foreground mb-3">{t("footballPages.linksTitle")}</h2>
        <p className="text-muted-foreground mb-6 max-w-3xl">{t("footballPages.linksIntro")}</p>
        <div className={`grid gap-4 ${pages.length === 3 ? "md:grid-cols-3" : "md:grid-cols-2"}`}>
          {pages.map((p) => (
            <Card key={p.slug} className="bg-card border-border h-full">
              <CardContent className="p-6">
                <h3 className="text-xl font-semibold mb-2">
                  <Link to={`/${p.slug}`} className="text-primary underline underline-offset-4">{t(`footballPages.pages.${p.key}.linkLabel`)}</Link>
                </h3>
                <p className="text-muted-foreground leading-relaxed">{t(`footballPages.pages.${p.key}.linkText`)}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
