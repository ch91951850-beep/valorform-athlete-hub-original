import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { SEO } from "@/components/SEO";

const WhatAreWeDoing = () => {
  const { t } = useTranslation();

  type ServiceCard = { titleKey?: string; descKey?: string; title?: string; description?: string; path: string; icon: string };
  const services: ServiceCard[] = [
    { title: "Athletic Training", path: "/categories/athletic-training", description: "Sport-agnostic performance training — speed, power, agility and conditioning. Solo, dual or trio.", icon: "🏃" },
    { titleKey: "whatWeDo.evaluation.title", path: "/services/evaluation", descKey: "whatWeDo.evaluation.description", icon: "📋" },
    { titleKey: "whatWeDo.fatAnalysis.title", path: "/services/fat-analysis", descKey: "whatWeDo.fatAnalysis.description", icon: "⚖️" },
    { titleKey: "whatWeDo.footballTraining.title", path: "/services/football-training", descKey: "whatWeDo.footballTraining.description", icon: "⚽" },
    { titleKey: "whatWeDo.fullBodyWeight.title", path: "/services/full-body-weight", descKey: "whatWeDo.fullBodyWeight.description", icon: "🩻" },
    { titleKey: "whatWeDo.gymTraining.title", path: "/services/gym-training", descKey: "whatWeDo.gymTraining.description", icon: "🏋️" },
    { titleKey: "whatWeDo.lactateTest.title", path: "/services/lactate-test", descKey: "whatWeDo.lactateTest.description", icon: "🩸" },
    { titleKey: "whatWeDo.nutrition.title", path: "/services/nutrition", descKey: "whatWeDo.nutrition.description", icon: "🥚" },
    { titleKey: "whatWeDo.performanceDiagnostic.title", path: "/services/performance-diagnostic", descKey: "whatWeDo.performanceDiagnostic.description", icon: "🫀" },
    { titleKey: "whatWeDo.psychology.title", path: "/services/psychology", descKey: "whatWeDo.psychology.description", icon: "🧠" },
    { titleKey: "whatWeDo.vo2Max.title", path: "/services/vo2-max", descKey: "whatWeDo.vo2Max.description", icon: "💨" },
  ].sort((a, b) => {
    const an = (a.title ?? t(a.titleKey!)) as string;
    const bn = (b.title ?? t(b.titleKey!)) as string;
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
    name: s.title ?? t(s.titleKey!),
    description: s.description ?? t(s.descKey!),
    url: `https://valorform-athlete-hub.lovable.app${s.path}`,
    provider: { "@type": "Organization", name: "Valorform" },
  }));

  return (
    <div className="min-h-screen bg-background">
      <SEO
        title="What We Do — Sports Performance Services | Valorform"
        description="Athletic & football training, lactate and VO2 max testing, body composition, nutrition and sport psychology. Explore all 11 Valorform services."
        path="/what-are-we-doing"
        jsonLd={[faqJsonLd, ...servicesJsonLd]}
      />
      <Navigation />
      
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-6xl">
          <h1 className="text-5xl md:text-6xl font-bold mb-6 text-center text-foreground">
            {t("whatWeDo.title")}
          </h1>
          
          <p className="text-xl text-center text-muted-foreground mb-12 max-w-3xl mx-auto">
            {t("whatWeDo.description")}
          </p>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {services.map((service) => (
              <Link key={service.path} to={service.path} onClick={() => window.scrollTo(0, 0)}>
                <Card className="bg-card/50 border-border/30 hover:border-primary transition-all duration-300 group h-full">
                  <CardContent className="p-6">
                    <div className="w-12 h-12 rounded-lg bg-primary/20 flex items-center justify-center mb-4">
                      <span className="text-2xl" aria-hidden="true">{service.icon}</span>
                    </div>
                    <h3 className="text-xl font-bold mb-3 text-foreground group-hover:text-primary transition-colors">
                      {service.title ?? t(service.titleKey!)}
                    </h3>
                    <p className="text-sm text-muted-foreground">{service.description ?? t(service.descKey!)}</p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </div>

      <ScrollToTop />
      <Footer />
    </div>
  );
};

export default WhatAreWeDoing;
