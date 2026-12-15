import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { SEO } from "@/components/SEO";

/**
 * HTML sitemap — a crawlable, human-readable index of every public page.
 * Removes orphan pages and reduces crawl depth: every indexable URL is at most
 * two clicks from the homepage. Mirrors public/sitemap.xml.
 */

interface Group {
  /** i18n key under htmlSitemap.groups */
  heading: string;
  links: Array<{ to: string; labelKey: string }>;
}

const GROUPS: Group[] = [
  {
    heading: "main",
    links: [
      { to: "/", labelKey: "htmlSitemap.labels.home" },
      { to: "/areas-of-expertise", labelKey: "htmlSitemap.labels.expertise" },
      { to: "/view-plans", labelKey: "htmlSitemap.labels.plans" },
      { to: "/reviews", labelKey: "htmlSitemap.labels.reviews" },
      { to: "/blog", labelKey: "htmlSitemap.labels.blog" },
      { to: "/contact", labelKey: "contactPage.navLabel" },
      { to: "/book", labelKey: "bookPage.navLabel" },
    ],
  },
  {
    heading: "programmes",
    links: [
      { to: "/categories/football-training", labelKey: "htmlSitemap.labels.catFootball" },
      { to: "/categories/athletic-training", labelKey: "htmlSitemap.labels.catAthletic" },
      { to: "/categories/normal-people", labelKey: "htmlSitemap.labels.catFitness" },
      { to: "/categories/elite-athletes", labelKey: "htmlSitemap.labels.catElite" },
    ],
  },
  {
    heading: "services",
    links: [
      { to: "/services/evaluation", labelKey: "tools.serviceNames.evaluation" },
      { to: "/services/fat-analysis", labelKey: "tools.serviceNames.fat-analysis" },
      { to: "/services/football-training", labelKey: "tools.serviceNames.football-training" },
      { to: "/services/full-body-weight", labelKey: "tools.serviceNames.full-body-weight" },
      { to: "/services/gym-training", labelKey: "tools.serviceNames.gym-training" },
      { to: "/services/lactate-test", labelKey: "tools.serviceNames.lactate-test" },
      { to: "/services/nutrition", labelKey: "tools.serviceNames.nutrition" },
      { to: "/services/performance-diagnostic", labelKey: "tools.serviceNames.performance-diagnostic" },
      { to: "/services/psychology", labelKey: "tools.serviceNames.psychology" },
      { to: "/services/vo2-max", labelKey: "tools.serviceNames.vo2-max" },
    ],
  },
  {
    heading: "tools",
    links: [
      { to: "/tools", labelKey: "htmlSitemap.labels.toolsHub" },
      { to: "/tools/protein-calculator", labelKey: "tools.items.protein-calculator.name" },
      { to: "/tools/hydration-calculator", labelKey: "tools.items.hydration-calculator.name" },
      { to: "/tools/calorie-macro-calculator", labelKey: "tools.items.calorie-macro-calculator.name" },
      { to: "/tools/sprint-speed-calculator", labelKey: "tools.items.sprint-speed-calculator.name" },
      { to: "/tools/training-load-calculator", labelKey: "tools.items.training-load-calculator.name" },
      { to: "/tools/vo2-max-calculator", labelKey: "tools.items.vo2-max-calculator.name" },
      { to: "/tools/heart-rate-zones-calculator", labelKey: "tools.items.heart-rate-zones-calculator.name" },
      { to: "/tools/one-rep-max-calculator", labelKey: "tools.items.one-rep-max-calculator.name" },
      { to: "/tools/bmi-calculator", labelKey: "tools.items.bmi-calculator.name" },
      { to: "/tools/body-fat-calculator", labelKey: "tools.items.body-fat-calculator.name" },
    ],
  },
  {
    heading: "guides",
    links: [
      { to: "/guides/vo2-max", labelKey: "htmlSitemap.labels.guideVo2" },
      { to: "/blog/improve-vo2max", labelKey: "htmlSitemap.labels.postVo2" },
      { to: "/blog/lactate-threshold-training", labelKey: "htmlSitemap.labels.postLactate" },
      { to: "/blog/nutrition-for-endurance", labelKey: "htmlSitemap.labels.postNutrition" },
    ],
  },
  {
    heading: "local",
    links: [
      { to: "/personal-trainer-munich", labelKey: "htmlSitemap.labels.localMunich" },
      { to: "/leistungsdiagnostik-trudering", labelKey: "htmlSitemap.labels.localTrudering" },
      { to: "/vo2max-test-riem", labelKey: "htmlSitemap.labels.localRiem" },
      { to: "/personal-trainer-muenchen-ost", labelKey: "htmlSitemap.labels.localEast" },
      { to: "/athletiktraining-fussball", labelKey: "footballPages.pages.athletik.linkLabel" },
      { to: "/schnelligkeitstraining-fussball", labelKey: "footballPages.pages.speed.linkLabel" },
      { to: "/personal-trainer-fussball-muenchen", labelKey: "footballPages.pages.trainer.linkLabel" },
    ],
  },
  {
    heading: "legal",
    links: [
      { to: "/privacy", labelKey: "auditSeo.privacyTitle" },
      { to: "/imprint", labelKey: "htmlSitemap.labels.imprint" },
      { to: "/terms", labelKey: "htmlSitemap.labels.terms" },
      { to: "/cookies", labelKey: "htmlSitemap.labels.cookies" },
    ],
  },
];

const SiteMapPage = () => {
  const { t } = useTranslation();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: t("nav.home"), item: "https://valorform.com/" },
      { "@type": "ListItem", position: 2, name: t("htmlSitemap.heading"), item: "https://valorform.com/sitemap" },
    ],
  };

  return (
    <div className="min-h-screen bg-background">
      <SEO
        title={t("htmlSitemap.title")}
        description={t("htmlSitemap.description")}
        path="/sitemap"
        jsonLd={jsonLd}
      />
      <Navigation />
      <main id="main-content" className="container mx-auto max-w-5xl px-4 py-16">
        <nav aria-label="Breadcrumb" className="mb-6 text-sm text-muted-foreground">
          <ol className="flex gap-2">
            <li>
              <Link to="/" className="hover:text-primary">
                {t("nav.home", "Home")}
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page">{t("htmlSitemap.heading")}</li>
          </ol>
        </nav>

        <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
          {t("htmlSitemap.h1")}
        </h1>
        <p className="text-muted-foreground mb-12 max-w-3xl">{t("htmlSitemap.intro")}</p>

        <div className="grid gap-10 md:grid-cols-2">
          {GROUPS.map((group) => (
            <section key={group.heading} aria-labelledby={`sm-${group.heading}`}>
              <h2 id={`sm-${group.heading}`} className="text-xl font-bold text-primary mb-4">
                {t(`htmlSitemap.groups.${group.heading}`)}
              </h2>
              <ul className="space-y-2 text-sm">
                {group.links.map((l) => (
                  <li key={l.to}>
                    <Link to={l.to} className="text-muted-foreground hover:text-primary transition-colors">
                      {t(l.labelKey)}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default SiteMapPage;
