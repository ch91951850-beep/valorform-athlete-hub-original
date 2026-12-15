import { KeyServiceLinks } from "@/components/KeyServiceLinks";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Card, CardContent } from "@/components/ui/card";

const DIRECTIONS_URL = "https://www.google.com/maps/dir/?api=1&destination=Adalbert-Stifter-Str.+13%2C+85540+Haar";

/** Practical details every service and local page needs: who it is for, how it runs, coach, location and booking. */
/** `shared={false}` (category pages) leaves out the coach, location and booking text that the service pages already carry. */
export function ServiceVisitInfo({ service, shared = true }: { service: string; shared?: boolean }) {
  const { t } = useTranslation();
  const blocks: Array<[string, string]> = [
    [t("visit.forTitle"), t(`visit.items.${service}.for`)],
    [t("visit.processTitle"), t(`visit.items.${service}.process`)],
    [t("visit.takeawayTitle"), t(`visit.items.${service}.takeaway`)],
    ...(shared ? [[t("visit.coachTitle"), t("visit.coachText")] as [string, string]] : []),
  ];
  return (
    <section aria-labelledby="visit-info" className="px-4 pt-12 pb-16">
      <div className="mx-auto max-w-4xl">
        <h2 id="visit-info" className="text-3xl font-bold mb-6 text-foreground">{t("visit.title")}</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {blocks.map(([heading, text]) => (
            <Card key={heading} className="bg-card border-border">
              <CardContent className="p-6">
                <h3 className="text-xl font-semibold text-primary mb-2">{heading}</h3>
                <p className="text-muted-foreground leading-relaxed">{text}</p>
              </CardContent>
            </Card>
          ))}
          {shared && (<>
          <Card className="bg-card border-border">
            <CardContent className="p-6">
              <h3 className="text-xl font-semibold text-primary mb-2">{t("visit.locationTitle")}</h3>
              <p className="text-muted-foreground leading-relaxed mb-3">{t("visit.locationText")}</p>
              <a href={DIRECTIONS_URL} target="_blank" rel="noopener noreferrer" className="text-primary font-semibold underline underline-offset-4">
                {t("visit.mapLink")}
              </a>
            </CardContent>
          </Card>
          <Card className="bg-card border-border">
            <CardContent className="p-6">
              <h3 className="text-xl font-semibold text-primary mb-2">{t("visit.bookTitle")}</h3>
              <p className="text-muted-foreground leading-relaxed mb-3">{t("visit.bookText")}</p>
              <p className="flex flex-wrap gap-x-5 gap-y-2">
                <Link to="/#contact" className="text-primary font-semibold underline underline-offset-4">{t("visit.contactLink")}</Link>
                <Link to="/reviews" className="text-primary font-semibold underline underline-offset-4">{t("visit.resultsLink")}</Link>
              </p>
            </CardContent>
          </Card>
          </>)}
        </div>
        {!shared && (
          <p className="mt-6 flex flex-wrap gap-x-5 gap-y-2">
            <Link to="/about" className="text-primary font-semibold underline underline-offset-4">{t("about.linkLabel")}</Link>
            <Link to="/contact" className="text-primary font-semibold underline underline-offset-4">{t("visit.contactLink")}</Link>
            <Link to="/view-plans" className="text-primary font-semibold underline underline-offset-4">{t("about.pricesLink")}</Link>
          </p>
        )}
        <KeyServiceLinks className="mt-8" />
      </div>
    </section>
  );
}
