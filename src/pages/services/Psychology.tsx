import { ServicePageSEO, ServiceAvailabilityBadges } from "@/components/ServicePageSEO";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Target, TrendingUp, BarChart3, Brain, ShoppingCart } from "lucide-react";
import psychologyImage from "@/assets/services/psychology.jpg";
import { Link } from "react-router-dom";
import { useCart } from "@/contexts/CartContext";
import { toast } from "sonner";
import { SERVICE_PRICES } from "@/lib/stripePrices";
import { useTranslation } from "react-i18next";
import { useCurrencyFormat } from "@/hooks/useCurrencyFormat";
import { PsychologyPillars } from "@/components/PsychologyPillars";
import { ServiceFaq } from "@/components/ServiceFaq";

const psychologyFaqs = [
  {
    q: "What is sport psychology coaching?",
    a: "Structured 1:1 coaching that trains mental skills — focus, confidence, arousal control, self-talk and pre-competition routines — the same way physical qualities are trained: assessed, practiced and reviewed.",
  },
  {
    q: "Who benefits from sport psychology?",
    a: "Anyone whose performance is capped by nerves, inconsistency or motivation dips: competitive athletes on match day, fitness enthusiasts stuck in a plateau, or footballers preparing for high-pressure trials and games.",
  },
  {
    q: "How is sport psychology delivered at Valorform?",
    a: "Sessions run 1:1 in our Munich studio or via secure video worldwide. Each block includes an intake, a mental-skills plan, weekly practice tasks and monthly reviews to track measurable change.",
  },
  {
    q: "How many sessions do I need to see results?",
    a: "Most clients notice sharper focus and calmer pre-performance routines within 4–6 weekly sessions. Deeper work on confidence, identity or recovery from setbacks typically runs 8–12 weeks.",
  },
];

const Psychology = () => {
  const { t } = useTranslation();
  const { addItem } = useCart();
  const { formatPrice } = useCurrencyFormat();

  const handleAddToCart = () => {
    const priceId = SERVICE_PRICES["psychology-session"];
    
    addItem({
      id: "psychology-session",
      name: t("services.psychology"),
      price: "£40",
      duration: "Single Session",
      category: "service",
      quantity: 1,
      priceId,
    });
    toast.success(t("common.addedToCart"));
  };

  return (
    <div className="min-h-screen bg-background">
      <ServicePageSEO slug="psychology" />
      <Navigation />
      
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <div className="flex items-center gap-4 mb-6">
            <Brain className="h-12 w-12 text-primary" />
            <h1 className="text-5xl md:text-6xl font-bold text-foreground">
              {t("services.psychology")}
            </h1>
          </div>
          <ServiceAvailabilityBadges slug="psychology" className="mb-6" />
          
          <img 
            src={psychologyImage} 
            alt={t("services.psychology")} 
            className="w-full h-64 object-cover rounded-lg mb-8 shadow-lg"
          />
          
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
                  {t("whatWeDo.psychology.description")}
                </p>
              </div>
              
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <TrendingUp className="h-6 w-6 text-primary" />
                  <h2 className="text-2xl font-bold text-foreground">{t("servicePages.benefitsInSport")}</h2>
                </div>
                <p className="text-muted-foreground leading-relaxed">
                  {t("servicePages.psychologyBenefits")}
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
                  {t("servicePages.psychologyImpact")}
                </p>
              </div>
            </CardContent>
          </Card>

          <div className="my-8 -mx-4">
            <PsychologyPillars />
          </div>

          <Card className="bg-card border-primary/50 border-2 mb-6">
            <CardContent className="p-8">
              <h2 className="text-2xl font-bold mb-6 text-foreground">{t("servicePages.pricing")}</h2>
              
              <div className="bg-background/50 rounded-lg p-6 mb-6">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="text-xl font-semibold text-foreground mb-1">{t("services.psychology")}</h3>
                    <p className="text-muted-foreground">{t("whatWeDo.psychology.description")}</p>
                  </div>
                  <div className="text-right flex items-center gap-4">
                    <div>
                      <p className="text-4xl font-bold text-primary">{formatPrice(40)}</p>
                      <p className="text-sm text-muted-foreground">{t("servicePages.perSession")}</p>
                    </div>
                    <Button onClick={handleAddToCart} size="lg">
                      <ShoppingCart className="h-5 w-5 mr-2" />
                      {t("servicePages.addToCart")}
                    </Button>
                  </div>
                </div>
              </div>

              <div className="mb-6">
                <h3 className="text-lg font-semibold text-foreground mb-2">{t("servicePages.periodizedPlans")}</h3>
                <p className="text-muted-foreground mb-4">{t("servicePages.includeInPlan")}</p>
                
                <Button 
                  asChild
                  className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                  size="lg"
                >
                  <Link to="/categories/elite-athletes">{t("nav.eliteAthletes")}</Link>
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card/50 border-border">
            <CardContent className="p-6 text-center">
              <p className="text-muted-foreground">
                {t("servicePages.readyToBuild")}{" "}
                <Link to="/" className="text-primary hover:underline font-semibold">
                  {t("servicePages.getStartedNow")}
                </Link>
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      <ServiceFaq items={psychologyFaqs} idPrefix="psychology" />

      <ScrollToTop />
      <Footer />
    </div>
  );
};

export default Psychology;
