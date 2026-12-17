import { viewCartSonner } from "@/lib/cartToast";
import { ServiceVisitInfo } from "@/components/ServiceVisitInfo";
import { FootballAmateurLinks } from "@/components/FootballAmateurLinks";
import { ServiceKeyFacts, useCoreFaqs } from "@/components/ServiceKeyFacts";
import { ServicePageSEO, ServiceAvailabilityBadges } from "@/components/ServicePageSEO";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { RelatedTools } from "@/components/RelatedTools";
import { ScrollToTop } from "@/components/ScrollToTop";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Target, TrendingUp, BarChart3, CircleDot, ShoppingCart } from "lucide-react";
import footballTrainingImage from "@/assets/services/football-training.webp";
import { Link } from "react-router-dom";
import { Questionnaire } from "@/components/Questionnaire";
import { useState } from "react";
import { useCart } from "@/contexts/CartContext";
import { toast } from "sonner";
import { FOOTBALL_SESSION_PRICES, FOOTBALL_SESSION_EUR, STRIPE_PRICES } from "@/lib/stripePrices";
import { useTranslation } from "react-i18next";
import { useCurrencyFormat } from "@/hooks/useCurrencyFormat";
import { ServiceFaq } from "@/components/ServiceFaq";
import { FootballTrainingPillars } from "@/components/FootballTrainingPillars";

const FootballTraining = () => {
  const { t } = useTranslation();
  const [questionnaireOpen, setQuestionnaireOpen] = useState(false);
  const { addItem } = useCart();
  const { formatPrice } = useCurrencyFormat();
  const coreFaqs = useCoreFaqs("football");
  const footballFaqs = [...coreFaqs, ...(t("servicePages.footballTraining.faqs", { returnObjects: true }) as { q: string; a: string }[])];
  const footballProgressSteps = t("servicePages.footballProgressSteps", { returnObjects: true }) as string[];

  const handleAddSessionToCart = (sessionType: string, price: string, priceKey: string) => {
    const priceId = FOOTBALL_SESSION_PRICES[priceKey];
    if (!priceId) {
      toast.error(t("servicePages.footballTraining.priceNotFound"));
      return;
    }
    
    addItem({
      id: `football-session-${priceKey}`,
      name: `${t("services.footballTraining")} ${sessionType}`,
      price,
      duration: "Single Session",
      category: "football",
      quantity: 1,
      priceId,
    });
    toast.success(t("servicePages.footballTraining.addedToCart", { name: sessionType }), viewCartSonner(t("cart.viewCart")));
  };

  const handleAddPlanToCart = (packType: string, duration: string, price: string) => {
    const priceId = STRIPE_PRICES.football[packType]?.[duration];
    if (!priceId) {
      toast.error(t("servicePages.footballTraining.priceNotFound"));
      return;
    }
    
    addItem({
      id: `football-${packType.toLowerCase()}-${duration.toLowerCase().replace(" ", "-")}`,
      name: `${t("services.footballTraining")} ${packType}`,
      price,
      duration,
      category: "football",
      quantity: 1,
      priceId,
    });
    toast.success(t("servicePages.footballTraining.addedToCart", { name: `${packType} (${duration})` }), viewCartSonner(t("cart.viewCart")));
  };

  const sessionTypes = [
    { name: t("servicePages.footballTraining.soloAthlete"), gbp: FOOTBALL_SESSION_EUR.solo, key: "solo" },
    { name: t("servicePages.footballTraining.dualForce"), gbp: FOOTBALL_SESSION_EUR.dual, key: "dual" },
    { name: t("servicePages.footballTraining.eliteTrio"), gbp: FOOTBALL_SESSION_EUR.trio, key: "trio" },
    { name: t("servicePages.footballTraining.strikerSpecial"), gbp: FOOTBALL_SESSION_EUR.striker, key: "striker" },
  ];

  return (
    <div className="min-h-screen bg-background">
      <ServicePageSEO slug="football-training" />
      <Navigation />
      <main id="main-content">
      <Questionnaire open={questionnaireOpen} onOpenChange={setQuestionnaireOpen} />
      
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <div className="flex items-center gap-4 mb-6">
            <CircleDot className="h-12 w-12 text-primary" />
            <h1 className="text-5xl md:text-6xl font-bold text-foreground">
              {t("services.footballTraining")}
            </h1>
          </div>
          <ServiceAvailabilityBadges slug="football-training" className="mb-6" />
          
          <img 
            src={footballTrainingImage} width={1024} height={576} 
            alt={t("services.footballTraining")} 
            className="w-full h-64 object-cover rounded-lg mb-8 shadow-lg" loading="lazy" decoding="async" />
          
          <Card className="bg-card border-border mb-8">
            <CardContent className="p-8 space-y-8">
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <div className="bg-primary/10 p-2 rounded-lg">
                    <Target className="h-6 w-6 text-primary" />
                  </div>
                  <h2 className="text-2xl font-bold text-foreground">{t("servicePages.whatItIs")}</h2>
                </div>
                <p className="text-muted-foreground leading-relaxed">
                  {t("servicePages.footballWhatItIs")}
                </p>
              </div>
              
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <TrendingUp className="h-6 w-6 text-primary" />
                  <h2 className="text-2xl font-bold text-foreground">{t("servicePages.benefitsInSport")}</h2>
                </div>
                <p className="text-muted-foreground leading-relaxed">
                  {t("servicePages.footballBenefits")}
                </p>
              </div>
              
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <div className="bg-primary/10 p-2 rounded-lg">
                    <BarChart3 className="h-6 w-6 text-primary" />
                  </div>
                  <h2 className="text-2xl font-bold text-foreground">{t("servicePages.performanceImpact")}</h2>
                </div>
                <p className="text-muted-foreground leading-relaxed">
                  {t("servicePages.footballImpact")}
                </p>
              </div>
            </CardContent>
          </Card>


          <div className="my-8 -mx-4">
            <FootballTrainingPillars />
          </div>

          <Card className="bg-card border-border mb-8">
            <CardContent className="p-8">
              <h2 className="text-2xl font-bold text-foreground mb-3">{t("servicePages.footballProgressTitle")}</h2>
              <p className="text-muted-foreground mb-4">{t("servicePages.footballProgressIntro")}</p>
              <ol className="list-decimal pl-5 space-y-2 text-muted-foreground">
                {footballProgressSteps.map((step) => <li key={step}>{step}</li>)}
              </ol>
              <div className="flex flex-wrap gap-3 mt-6">
                <Button asChild variant="outline">
                  <Link to="/tools/training-load-calculator">{t("servicePages.footballProgressToolLink")}</Link>
                </Button>
                <Button asChild variant="outline">
                  <Link to="/reviews">{t("servicePages.footballProgressStoriesLink")}</Link>
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Football Training Programs - Session Packs */}
          <Card className="bg-card border-primary/50 border-2 mb-6">
            <CardContent className="p-8">
              <h2 className="text-2xl font-bold mb-4 text-foreground">{t("servicePages.footballTraining.sessionsHeading")}</h2>
              <p className="text-muted-foreground mb-6">
                {t("servicePages.footballTraining.sessionsDescription")}
              </p>
              
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                {sessionTypes.map((session) => (
                  <div key={session.key} className="bg-background/50 rounded-lg p-4 text-center border border-border">
                    <h4 className="font-semibold text-foreground mb-1">{session.name}</h4>
                    <p className="text-xl font-bold text-primary mb-3">{formatPrice(session.gbp)}{t("servicePages.footballTraining.perSession")}</p>
                    <Button 
                      size="sm" 
                      onClick={() => handleAddSessionToCart(`${session.name} Session`, `£${session.gbp}`, session.key)}
                      className="w-full"
                    >
                      <ShoppingCart className="h-4 w-4 mr-2" />
                      {t("servicePages.footballTraining.addToCart")}
                    </Button>
                  </div>
                ))}
              </div>
              
              <Button 
                asChild
                className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                size="lg"
              >
                <Link to="/categories/football-training">
                  {t("servicePages.footballTraining.viewAllPricing")}
                </Link>
              </Button>
            </CardContent>
          </Card>

          {/* Periodized Monthly Plans hidden per request — football monthly plans not offered */}

          {/* CTA */}
          <Card className="bg-card/50 border-border">
            <CardContent className="p-6 text-center">
              <p className="text-muted-foreground">
                {t("servicePages.footballTraining.needTeamPlans")}{" "}
                <Link to="/view-plans" className="text-primary hover:underline font-semibold">
                  {t("servicePages.footballTraining.viewTeamOptions")}
                </Link>
              </p>
            </CardContent>
          </Card>

          {/* Bottom CTA */}
          <Card className="bg-card/50 border-border mt-6">
            <CardContent className="p-6 text-center">
              <p className="text-muted-foreground">
                {t("servicePages.footballTraining.notSureWhich")}{" "}
                <button 
                  onClick={() => setQuestionnaireOpen(true)}
                  className="text-primary hover:underline font-semibold cursor-pointer bg-transparent border-none p-0"
                >
                  {t("servicePages.footballTraining.takeQuestionnaire")}
                </button>
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      <ServiceKeyFacts service="football" />
      <FootballAmateurLinks />

      <ServiceFaq title={t("servicePages.footballTraining.faqTitle")} items={footballFaqs} idPrefix="football" />

      <ServiceVisitInfo service="footballTraining" />
      <ScrollToTop />
      <RelatedTools serviceSlug="football-training" />
      </main>
      <Footer />
    </div>
  );
};

export default FootballTraining;
