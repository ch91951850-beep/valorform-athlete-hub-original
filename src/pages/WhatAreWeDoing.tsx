import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

const WhatAreWeDoing = () => {
  const { t } = useTranslation();

  type ServiceCard = { titleKey?: string; descKey?: string; title?: string; description?: string; path: string; icon?: string };
  const services: ServiceCard[] = [
    { title: "Athletic Training", path: "/categories/athletic-training", description: "Sport-agnostic performance training — speed, power, agility and conditioning. Solo, dual or trio.", icon: "🏃" },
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
    const an = (a.title ?? t(a.titleKey!)) as string;
    const bn = (b.title ?? t(b.titleKey!)) as string;
    return an.localeCompare(bn);
  });

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-6xl">
          <h1 className="text-5xl md:text-6xl font-bold mb-6 text-center text-foreground">
            {t("whatWeDo.title")}
          </h1>
          
          <p className="text-xl text-center text-muted-foreground mb-12 max-w-3xl mx-auto">
            {t("whatWeDo.description")}
          </p>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((service) => (
              <Link key={service.path} to={service.path}>
                <Card className="bg-card border-border hover:border-primary transition-all duration-300 group h-full">
                  <CardContent className="p-6">
                    <h3 className="text-xl font-bold mb-2 text-foreground group-hover:text-primary transition-colors">
                      {t(service.titleKey)}
                    </h3>
                    <p className="text-muted-foreground">{t(service.descKey)}</p>
                  </CardContent>
                </Card>
              </Link>
            ))}

            <Link to="/categories/athletic-training">
              <Card className="bg-card border-border hover:border-primary transition-all duration-300 group h-full">
                <CardContent className="p-6">
                  <div className="text-3xl mb-2">🏃</div>
                  <h3 className="text-xl font-bold mb-2 text-foreground group-hover:text-primary transition-colors">
                    Athletic Training
                  </h3>
                  <p className="text-muted-foreground">Sport-agnostic performance training — speed, power, agility and conditioning. Solo, dual or trio.</p>
                </CardContent>
              </Card>
            </Link>
          </div>
        </div>
      </div>

      <ScrollToTop />
      <Footer />
    </div>
  );
};

export default WhatAreWeDoing;
