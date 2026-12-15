import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { SEO } from "@/components/SEO";
import { SeoLongform } from "@/components/SeoLongform";
import { SERVICE_ICONS } from "@/lib/serviceIcons";

const WhatAreWeDoing = () => {
  const { t } = useTranslation();

  type ServiceCard = { titleKey: string; descKey: string; path: string };
  const services: ServiceCard[] = [
    { titleKey: "whatWeDo.athleticTraining.title", path: "/categories/athletic-training", descKey: "whatWeDo.athleticTraining.description" },
    { titleKey: "whatWeDo.evaluation.title", path: "/services/evaluation", descKey: "whatWeDo.evaluation.description" },
    { titleKey: "whatWeDo.fatAnalysis.title", path: "/services/fat-analysis", descKey: "whatWeDo.fatAnalysis.description" },
    { titleKey: "whatWeDo.footballTraining.title", path: "/services/football-training", descKey: "whatWeDo.footballTraining.description" },
    { titleKey: "whatWeDo.fullBodyWeight.title", path: "/services/full-body-weight", descKey: "whatWeDo.fullBodyWeight.description" },
    { titleKey: "whatWeDo.gymTraining.title", path: "/services/gym-training", descKey: "whatWeDo.gymTraining.description" },
    { titleKey: "whatWeDo.lactateTest.title", path: "/services/lactate-test", descKey: "whatWeDo.lactateTest.description" },
    { titleKey: "whatWeDo.nutrition.title", path: "/services/nutrition", descKey: "whatWeDo.nutrition.description" },
    { titleKey: "whatWeDo.performanceDiagnostic.title", path: "/services/performance-diagnostic", descKey: "whatWeDo.performanceDiagnostic.description" },
    { titleKey: "whatWeDo.psychology.title", path: "/services/psychology", descKey: "whatWeDo.psychology.description" },
    { titleKey: "whatWeDo.vo2Max.title", path: "/services/vo2-max", descKey: "whatWeDo.vo2Max.description" },
  ].sort((a, b) => {
    const an = t(a.titleKey) as string;
    const bn = t(b.titleKey) as string;
    return an.localeCompare(bn);
  });

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: "What services does Valorform offer?",
        acceptedAnswer: { "@type": "Answer", text: "Athletic Training, Evaluation, Fat Analysis, Football Training, Full Body Weight, Gym Training, Lactate Test, Nutrition, Performance Diagnostic, Psychology and VO2 Max testing." },
      },
      {
        "@type": "Question",
        name: "Can I book a single session or only packs?",
        acceptedAnswer: { "@type": "Answer", text: "Both. Most services are available as single sessions or as 5, 10 and 20 session packs with progressive savings." },
      },
      {
        "@type": "Question",
        name: "Which currencies are supported?",
        acceptedAnswer: { "@type": "Answer", text: "EUR, GBP, USD and PLN. Prices are converted live from our EUR base." },
      },
    ],
  };
  const servicesJsonLd = services.map((s) => ({
    "@context": "https://schema.org",
    "@type": "Service",
    name: t(s.titleKey) as string,
    description: t(s.descKey) as string,
    url: `https://valorform.com${s.path}`,
    provider: { "@type": "Organization", name: "Valorform" },
  }));

  return (
    <div className="min-h-screen bg-background">
      <SEO
        title={t("seo.areasOfExpertise.title", {
          defaultValue: "Areas of Expertise | Performance Training & Sports Science",
        })}
        description={t("seo.areasOfExpertise.description", {
          defaultValue:
            "Explore our core areas of expertise, including science-backed personal training, athletic performance coaching, elite football training, and precision sports nutrition.",
        })}
        path="/areas-of-expertise"
        jsonLd={[faqJsonLd, ...servicesJsonLd]}
      />
      <Navigation />
      <main id="main-content">
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-6xl">
          <h1 className="text-5xl md:text-6xl font-bold mb-6 text-center text-foreground">
            {t("whatWeDo.h1", { defaultValue: "Our Areas of Expertise" })}
          </h1>
          
          <p className="text-xl text-center text-muted-foreground mb-12 max-w-3xl mx-auto">
            {t("whatWeDo.description")}
          </p>

          {/* SEO pillar sections — semantic H2s with primary target keywords */}
          <section aria-label="Core pillars" className="grid md:grid-cols-2 gap-6 mb-12">
            <Link to="/services/gym-training" className="block">
              <Card className="bg-card/50 border-border/30 hover:border-primary transition-all duration-300 h-full">
                <CardContent className="p-6">
                  <h2 className="text-2xl font-bold mb-3 text-primary">{t("whatWeDo.pillars.personal.title")}</h2>
                  <p className="text-sm text-muted-foreground">{t("whatWeDo.pillars.personal.desc")}</p>
                </CardContent>
              </Card>
            </Link>
            <Link to="/categories/athletic-training" className="block">
              <Card className="bg-card/50 border-border/30 hover:border-primary transition-all duration-300 h-full">
                <CardContent className="p-6">
                  <h2 className="text-2xl font-bold mb-3 text-primary">{t("whatWeDo.pillars.athletic.title")}</h2>
                  <p className="text-sm text-muted-foreground">{t("whatWeDo.pillars.athletic.desc")}</p>
                </CardContent>
              </Card>
            </Link>
            <Link to="/services/football-training" className="block">
              <Card className="bg-card/50 border-border/30 hover:border-primary transition-all duration-300 h-full">
                <CardContent className="p-6">
                  <h2 className="text-2xl font-bold mb-3 text-primary">{t("whatWeDo.pillars.football.title")}</h2>
                  <p className="text-sm text-muted-foreground">{t("whatWeDo.pillars.football.desc")}</p>
                </CardContent>
              </Card>
            </Link>
            <Link to="/services/nutrition" className="block">
              <Card className="bg-card/50 border-border/30 hover:border-primary transition-all duration-300 h-full">
                <CardContent className="p-6">
                  <h2 className="text-2xl font-bold mb-3 text-primary">{t("whatWeDo.pillars.nutrition.title")}</h2>
                  <p className="text-sm text-muted-foreground">{t("whatWeDo.pillars.nutrition.desc")}</p>
                </CardContent>
              </Card>
            </Link>
          </section>

          <h2 className="sr-only">{t("whatWeDo.allServices")}</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {services.map((service) => (
              <Link key={service.path} to={service.path} onClick={() => window.scrollTo(0, 0)}>
                <Card className="bg-card/50 border-border/30 hover:border-primary transition-all duration-300 group h-full">
                  <CardContent className="p-6">
                    <div
                      className="w-14 h-14 rounded-xl border border-white/10 flex items-center justify-center mb-4"
                      style={{ backgroundColor: "hsl(0 0% 16%)" }}
                    >
                      <img
                        src={SERVICE_ICONS[service.path]?.art}
                        alt={t(service.titleKey)}
                        loading="lazy"
                        decoding="async"
                        width={40}
                        height={40}
                        className="h-10 w-10 object-contain [filter:brightness(0)_invert(1)_drop-shadow(0_1px_2px_rgba(0,0,0,0.6))]"
                      />
                    </div>
                    <h3 className="text-xl font-bold mb-3 text-foreground group-hover:text-primary transition-colors">
                      {t(service.titleKey)}
                    </h3>
                    <p className="text-sm text-muted-foreground">{t(service.descKey)}</p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </div>

      <SeoLongform ns="expertise" />

      <ScrollToTop />
      </main>
      <Footer />
    </div>
  );
};

export default WhatAreWeDoing;
