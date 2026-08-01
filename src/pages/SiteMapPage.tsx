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
  links: Array<{ to: string; label: string }>;
}

const GROUPS: Group[] = [
  {
    heading: "main",
    links: [
      { to: "/", label: "Home — Personal Training & Performance Coaching Munich" },
      { to: "/areas-of-expertise", label: "Services & Areas of Expertise" },
      { to: "/view-plans", label: "Coaching Plans & Pricing" },
      { to: "/reviews", label: "Client Case Studies & Reviews" },
      { to: "/blog", label: "Resources — Training & Nutrition Knowledge Center" },
    ],
  },
  {
    heading: "programmes",
    links: [
      { to: "/categories/football-training", label: "Football Training Plans" },
      { to: "/categories/athletic-training", label: "Athletic Training Plans" },
      { to: "/categories/normal-people", label: "Fitness Enthusiast Plans" },
      { to: "/categories/elite-athletes", label: "Elite Athlete Plans" },
      { to: "/normal-people", label: "Fitness Enthusiasts Programme" },
      { to: "/elite-athletes", label: "Elite Athlete Programme" },
    ],
  },
  {
    heading: "services",
    links: [
      { to: "/services/evaluation", label: "Evaluation" },
      { to: "/services/fat-analysis", label: "Body Composition Analysis" },
      { to: "/services/football-training", label: "Football Individual Coaching" },
      { to: "/services/full-body-weight", label: "Full Body Weight Training" },
      { to: "/services/gym-training", label: "Athletic Strength & Gym Training" },
      { to: "/services/lactate-test", label: "Lactate Threshold Test" },
      { to: "/services/nutrition", label: "Performance Nutrition Coaching" },
      { to: "/services/performance-diagnostic", label: "Performance Diagnostics" },
      { to: "/services/psychology", label: "Sport Psychology" },
      { to: "/services/vo2-max", label: "VO2 Max Test" },
    ],
  },
  {
    heading: "tools",
    links: [
      { to: "/tools", label: "Tools & Calculators" },
      { to: "/tools/protein-calculator", label: "Protein Calculator" },
      { to: "/tools/hydration-calculator", label: "Hydration Calculator" },
      { to: "/tools/calorie-macro-calculator", label: "Calorie & Macro Calculator" },
      { to: "/tools/sprint-speed-calculator", label: "Sprint Speed Calculator" },
      { to: "/tools/training-load-calculator", label: "Training Load Calculator" },
      { to: "/tools/vo2-max-calculator", label: "VO2 Max Calculator" },
      { to: "/tools/heart-rate-zones-calculator", label: "Heart Rate Zone Calculator" },
      { to: "/tools/one-rep-max-calculator", label: "One Rep Max Calculator" },
      { to: "/tools/bmi-calculator", label: "BMI Calculator" },
      { to: "/tools/body-fat-calculator", label: "Body Fat Calculator" },
    ],
  },
  {
    heading: "guides",
    links: [
      { to: "/guides/vo2-max", label: "VO2 Max — The Complete Guide" },
      { to: "/blog/improve-vo2max", label: "How to Improve Your VO2 Max" },
      { to: "/blog/lactate-threshold-training", label: "Lactate Threshold Training: LT1 and LT2" },
      { to: "/blog/nutrition-for-endurance", label: "Sports Nutrition for Endurance Athletes" },
    ],
  },
  {
    heading: "local",
    links: [
      { to: "/personal-trainer-munich", label: "Personal Trainer Munich" },
      { to: "/leistungsdiagnostik-trudering", label: "Performance Diagnostics Trudering" },
      { to: "/vo2max-test-riem", label: "VO2 Max Test Riem" },
      { to: "/personal-trainer-muenchen-ost", label: "Personal Trainer Munich East" },
    ],
  },
  {
    heading: "legal",
    links: [
      { to: "/imprint", label: "Imprint / Impressum" },
      { to: "/terms", label: "Terms and Conditions" },
      { to: "/cookies", label: "Cookie Policy" },
    ],
  },
];

const SiteMapPage = () => {
  const { t } = useTranslation();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://valorform.com/" },
      { "@type": "ListItem", position: 2, name: "Sitemap", item: "https://valorform.com/sitemap" },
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
      <main className="container mx-auto max-w-5xl px-4 py-16">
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
                      {l.label}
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
