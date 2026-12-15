import { Link, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";

/** The six key pages, each linked with the exact phrase it should be found for. */
export const KEY_SERVICE_LINKS = [
  { key: "vo2", path: "/services/vo2-max" },
  { key: "lactate", path: "/services/lactate-test" },
  { key: "diagnostic", path: "/services/performance-diagnostic" },
  { key: "fat", path: "/services/fat-analysis" },
  { key: "trainer", path: "/personal-trainer-munich" },
  { key: "trainerEast", path: "/personal-trainer-muenchen-ost" },
] as const;

export function KeyServiceLinks({ className = "" }: { className?: string }) {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const links = KEY_SERVICE_LINKS.filter((l) => l.path !== pathname.replace(/\/$/, ""));

  return (
    <nav aria-label={t("keyPhrases.aria")} className={className}>
      <p className="text-lg font-semibold text-foreground mb-3">{t("keyPhrases.heading")}</p>
      <ul className="flex flex-wrap gap-x-6 gap-y-2">
        {links.map((l) => (
          <li key={l.key}>
            <Link to={l.path} className="text-primary font-medium underline underline-offset-4 hover:text-primary/80">
              {t(`keyPhrases.${l.key}`)}
            </Link>
          </li>
        ))}
        <li>
          <Link to="/blog" className="text-primary font-medium underline underline-offset-4 hover:text-primary/80">{t("keyPhrases.answers")}</Link>
        </li>
      </ul>
    </nav>
  );
}
