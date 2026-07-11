import { ServicePageSEO, ServiceAvailabilityBadges } from "@/components/ServicePageSEO";
import { ServiceIncludes } from "@/components/ServiceIncludes";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Target, TrendingUp, BarChart3, ClipboardCheck, ShoppingCart } from "lucide-react";
import evaluationImage from "@/assets/services/evaluation.jpg";
import { Link } from "react-router-dom";
import { useCart } from "@/contexts/CartContext";
import { toast } from "sonner";
import { SERVICE_PRICES } from "@/lib/stripePrices";
import { useTranslation } from "react-i18next";
import { useCurrencyFormat } from "@/hooks/useCurrencyFormat";
import { EvaluationPillars } from "@/components/EvaluationPillars";
import { ServiceFaq } from "@/components/ServiceFaq";

const evaluationFaqs = [
  {
    q: "What is a sports performance evaluation?",
    a: "It's a structured baseline assessment — health intake, movement screen, body composition and key strength or conditioning benchmarks — used to build a training plan on real data instead of guesswork.",
  },
  {
    q: "Who is the performance evaluation for?",
    a: "Anyone starting a new training block: fitness enthusiasts wanting a clear starting point, footballers preparing for a season, or competitive athletes needing objective baselines before periodized coaching.",
  },
  {
    q: "How long does the evaluation take and what do I get?",
    a: "The session lasts roughly 60 minutes in our Munich studio. You leave with a written report covering movement quality, body composition, baseline metrics and a prioritized next-step plan matched to your goals.",
  },
  {
    q: "How often should I redo the evaluation?",
    a: "Every 3–4 months, or at the start of a new training phase. Retesting the same metrics is the only way to prove your training block worked and to recalibrate the next one.",
  },
];

const Evaluation = () => {
  const { t } = useTranslation();
  const { addItem } = useCart();
  const { formatPrice } = useCurrencyFormat();

  const handleAddToCart = () => {
    addItem({
      id: "evaluation",
      name: t("services.evaluation"),
      price: formatPrice(69),
      duration: "Single Session",
      category: "service",
      quantity: 1,
      priceId: SERVICE_PRICES["evaluation"],
    });
    toast.success(t("common.addedToCart"));
  };

  return (
    <div className="min-h-screen bg-background">
      <ServicePageSEO slug="evaluation" />
      <Navigation />
      
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <div className="flex items-center gap-4 mb-6">
            <ClipboardCheck className="h-12 w-12 text-primary" />
            <h1 className="text-5xl md:text-6xl font-bold text-foreground">
              {t("services.evaluation")}
            </h1>
          </div>
          <ServiceAvailabilityBadges slug="evaluation" className="mb-6" />
          
          <img 
            src={evaluationImage} 
            alt={t("services.evaluation")} 
            className="w-full h-64 object-cover rounded-lg mb-8 shadow-lg"
            loading="lazy"
            width={1280}
            height={720}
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
                  {t("servicePages.evaluationDescription")}
                </p>
              </div>
              
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <TrendingUp className="h-6 w-6 text-primary" />
                  <h2 className="text-2xl font-bold text-foreground">{t("servicePages.benefitsInSport")}</h2>
                </div>
                <p className="text-muted-foreground leading-relaxed">
                  {t("servicePages.evaluationBenefits")}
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
                  {t("servicePages.evaluationImpact")}
                </p>
              </div>
            </CardContent>
          </Card>

          <ServiceIncludes slug="evaluation" />

          <div className="my-8 -mx-4">
            <EvaluationPillars />
          </div>

          <Card className="bg-card border-primary/50 border-2 mb-6">
            <CardContent className="p-8">
              <h2 className="text-2xl font-bold mb-6 text-foreground">{t("servicePages.pricing")}</h2>
              
              <div className="bg-background/50 rounded-lg p-6 mb-6">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="text-xl font-semibold text-foreground mb-1">{t("services.evaluation")}</h3>
                    <p className="text-muted-foreground">{t("whatWeDo.evaluation.description")}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-4xl font-bold text-primary">{formatPrice(69)}</p>
                    <p className="text-sm text-muted-foreground">{t("servicePages.perSession")}</p>
                  </div>
                </div>
              </div>
              
              <Button 
                className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                size="lg"
                onClick={handleAddToCart}
              >
                <ShoppingCart className="mr-2 h-5 w-5" />
                {t("servicePages.addToCart")}
              </Button>
            </CardContent>
          </Card>

          <Card className="bg-card/50 border-border">
            <CardContent className="p-6 text-center">
              <p className="text-muted-foreground">
                {t("servicePages.seriousAboutPerformance")}{" "}
                <Link to="/view-plans" className="text-primary hover:underline font-semibold">
                  {t("servicePages.viewOurPrograms")}
                </Link>
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      <ServiceFaq items={evaluationFaqs} idPrefix="evaluation" />

      <ScrollToTop />
      <Footer />
    </div>
  );
};

export default Evaluation;
