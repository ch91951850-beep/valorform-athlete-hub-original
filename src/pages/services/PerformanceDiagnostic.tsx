import { ServicePageSEO, ServiceAvailabilityBadges } from "@/components/ServicePageSEO";
import { ServiceIncludes } from "@/components/ServiceIncludes";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Target, TrendingUp, BarChart3, Zap } from "lucide-react";
import performanceDiagnosticImage from "@/assets/services/performance-diagnostic.jpg";
import { Link } from "react-router-dom";
import { useCart } from "@/contexts/CartContext";
import { useToast } from "@/hooks/use-toast";
import { useTranslation } from "react-i18next";
import { useCurrencyFormat } from "@/hooks/useCurrencyFormat";
import { ComingSoonButton } from "@/components/ComingSoonButton";
import { PerformanceDiagnosticPillars } from "@/components/PerformanceDiagnosticPillars";
import { ServiceFaq } from "@/components/ServiceFaq";

const performanceDiagnosticFaqs = [
  {
    q: "What is a full performance diagnostic?",
    a: "A complete sports performance workup — VO2 max, lactate thresholds, strength, power and speed benchmarks — combined into one report with training zones and a periodized plan tailored to your sport.",
  },
  {
    q: "Who benefits from a performance diagnostic in Munich?",
    a: "Endurance athletes, footballers, triathletes and serious fitness enthusiasts who want objective data driving their training instead of generic templates or watch-based estimates.",
  },
  {
    q: "How is a diagnostic different from a single test like VO2 max or lactate?",
    a: "A single test answers one question. A full diagnostic combines aerobic, metabolic and neuromuscular testing so we can see how your engine, strength and speed interact — and prescribe zones that respect all three.",
  },
  {
    q: "How often should I retest?",
    a: "Every 8–12 weeks between training blocks. Retesting the same protocol confirms whether the plan worked and gives us the data to recalibrate the next block on facts, not feelings.",
  },
];

const PerformanceDiagnostic = () => {
  const { t } = useTranslation();
  const { addItem } = useCart();
  const { toast } = useToast();
  const { formatPrice } = useCurrencyFormat();

  const handleAddToCart = () => {
    addItem({
      id: "performance-diagnostic-single",
      name: t("services.performanceDiagnostic"),
      price: "£25",
      duration: "Single Session",
      category: "service",
      quantity: 1,
      priceId: "price_1Shdg4CG0ladOQmHKhQ2iEPk",
    });
    toast({
      title: t("common.addedToCart"),
      description: `${t("services.performanceDiagnostic")} ${t("common.hasBeenAdded")}`,
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <ServicePageSEO slug="performance-diagnostic" />
      <Navigation />
      
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <div className="flex items-center gap-4 mb-6">
            <Zap className="h-12 w-12 text-primary" />
            <h1 className="text-5xl md:text-6xl font-bold text-foreground">
              {t("services.performanceDiagnostic")}
            </h1>
          </div>
          <ServiceAvailabilityBadges slug="performance-diagnostic" className="mb-6" />
          
          <img 
            src={performanceDiagnosticImage} 
            alt={t("services.performanceDiagnostic")} 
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
                  {t("whatWeDo.performanceDiagnostic.description")}
                </p>
              </div>
              
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <TrendingUp className="h-6 w-6 text-primary" />
                  <h2 className="text-2xl font-bold text-foreground">{t("servicePages.benefitsInSport")}</h2>
                </div>
                <p className="text-muted-foreground leading-relaxed">
                  {t("servicePages.performanceBenefits")}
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
                  {t("servicePages.performanceImpactDesc")}
                </p>
              </div>
            </CardContent>
          </Card>

          <ServiceIncludes slug="performance-diagnostic" />

          <div className="my-8 -mx-4">
            <PerformanceDiagnosticPillars />
          </div>

          <Card className="bg-card border-primary/50 border-2 mb-6">
            <CardContent className="p-8">
              <h2 className="text-2xl font-bold mb-6 text-foreground">{t("servicePages.pricing")}</h2>
              
              <div className="bg-background/50 rounded-lg p-6 mb-6">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="text-xl font-semibold text-foreground mb-1">{t("services.performanceDiagnostic")}</h3>
                    <p className="text-muted-foreground">{t("whatWeDo.performanceDiagnostic.description")}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-4xl font-bold text-primary">{formatPrice(49)}</p>
                    <p className="text-sm text-muted-foreground">{t("servicePages.perSession")}</p>
                  </div>
                </div>
              </div>

              <ComingSoonButton className="mb-4" />

              <div>
                <h3 className="text-lg font-semibold text-foreground mb-2">{t("servicePages.periodizedPlans")}</h3>
                <p className="text-muted-foreground mb-4">{t("servicePages.getBestValue")}</p>
                
                <Button 
                  asChild
                  variant="outline"
                  className="w-full"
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

      <ServiceFaq items={performanceDiagnosticFaqs} idPrefix="performance-diagnostic" />

      <ScrollToTop />
      <Footer />
    </div>
  );
};

export default PerformanceDiagnostic;
