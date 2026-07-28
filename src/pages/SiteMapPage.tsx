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
  heading: string;
  links: Array<{ to: string; label: string }>;
}

const GROUPS: Group[] = [
  {
    heading: "Main pages",
    links: [
      { to: "/", label: "Home — Personal Training & Performance Coaching Munich" },
      { to: "/areas-of-expertise", label: "Services & Areas of Expertise" },
      { to: "/view-plans", label: "Coaching Plans & Pricing" },
      { to: "/reviews", label: "Client Case Studies & Reviews" },
      { to: "/blog", label: "Resources — Training & Nutrition Knowledge Center" },
    ],
  },
  {
    heading: "Programmes",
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
    heading: "Services",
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
    heading: "Guides & articles",
    links: [
      { to: "/guides/vo2-max", label: "VO2 Max — The Complete Guide" },
      { to: "/blog/improve-vo2max", label: "How to Improve Your VO2 Max" },
      { to: "/blog/lactate-threshold-training", label: "Lactate Threshold Training: LT1 and LT2" },
      { to: "/blog/nutrition-for-endurance", label: "Sports Nutrition for Endurance Athletes" },
    ],
  },
  {
    heading: "Munich & local",
    links: [
      { to: "/personal-trainer-munich", label: "Personal Trainer Munich" },
      { to: "/leistungsdiagnostik-trudering", label: "Performance Diagnostics Trudering" },
      { to: "/vo2max-test-riem", label: "VO2 Max Test Riem" },
      { to: "/personal-trainer-muenchen-ost", label: "Personal Trainer Munich East" },
    ],
  },
  {
    heading: "Company & legal",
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
        title={t("htmlSitemap.title", "Sitemap — All Pages | Valorform Munich")}
        description={t(
          "htmlSitemap.description",
          "Browse every page on Valorform: football and athletic training programmes, personal training, nutrition coaching, performance diagnostics, guides and Munich locations.",
        )}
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
            <li aria-current="page">{t("htmlSitemap.heading", "Sitemap")}</li>
          </ol>
        </nav>

        <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
          {t("htmlSitemap.h1", "Sitemap — every page on Valorform")}
        </h1>
        <p className="text-muted-foreground mb-12 max-w-3xl">
          {t(
            "htmlSitemap.intro",
            "A complete index of our football training, athletic training, personal training and nutrition coaching pages, plus guides and Munich locations. Search engines can also use the XML sitemap at /sitemap.xml.",
          )}
        </p>

        <div className="grid gap-10 md:grid-cols-2">
          {GROUPS.map((group) => (
            <section key={group.heading} aria-labelledby={`sm-${group.heading.replace(/\s+/g, "-")}`}>
              <h2
                id={`sm-${group.heading.replace(/\s+/g, "-")}`}
                className="text-xl font-bold text-primary mb-4"
              >
                {group.heading}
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
