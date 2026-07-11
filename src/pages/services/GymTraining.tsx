import { ServicePageSEO, ServiceAvailabilityBadges } from "@/components/ServicePageSEO";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Target, TrendingUp, BarChart3, Dumbbell, ShoppingCart } from "lucide-react";
import gymTrainingImage from "@/assets/services/gym-training.jpg";
import { Link } from "react-router-dom";
import { useCart } from "@/contexts/CartContext";
import { toast } from "sonner";
import { STRIPE_PRICES } from "@/lib/stripePrices";
import { useTranslation } from "react-i18next";
import { useCurrencyFormat } from "@/hooks/useCurrencyFormat";
import { SeoLongform } from "@/components/SeoLongform";
import { ServiceFaq } from "@/components/ServiceFaq";
import { GymTrainingPillars } from "@/components/GymTrainingPillars";

const gymFaqs = [
  {
    q: "What makes Valorform's personal training in Munich science-based?",
    a: "Every plan starts with objective data — movement screen, body composition and optionally VO2 max or lactate testing. We then build periodised strength and conditioning blocks around your real numbers, and retest every 8–12 weeks so progress is measurable, not assumed.",
  },
  {
    q: "How many sessions per week do I need to see results?",
    a: "Most fitness enthusiasts see clear progress with 2 sessions per week combined with 1–2 self-guided workouts. Competitive athletes typically train 3–5 times per week, mixing strength, conditioning and sport-specific work. We tailor volume to your recovery capacity and goals.",
  },
  {
    q: "Can I do personal training with Valorform online?",
    a: "Yes. We deliver 1:1 coaching in-person at our Munich studio and fully online worldwide, with live video sessions, form checks and periodised programmes delivered through your phone.",
  },
];

const GymTraining = () => {
  const { t } = useTranslation();
  const { addItem } = useCart();
  const { formatPrice } = useCurrencyFormat();

  const handleAddToCart = (packType: string, duration: string, price: string) => {
    const priceId = STRIPE_PRICES.fitness[packType]?.[duration];
    if (!priceId) {
      toast.error("Price not found");
      return;
    }
    
    addItem({
      id: `gym-${packType.toLowerCase()}-${duration.toLowerCase().replace(" ", "-")}`,
      name: `${t("servicePages.gymTraining")} ${packType}`,
      price,
      duration,
      category: "fitness",
      quantity: 1,
      priceId,
    });
    toast.success(`${t("servicePages.gymTraining")} ${packType} (${duration}) ${t("common.hasBeenAdded")}`);
  };

  // EUR base prices — Monthly Fitness/Gym Training Plan tiers
  const prices = {
    "1-Pack": { "1 Month": 79, "3 Months": 225, "6 Months": 435, "12 Months": 840 },
    "2-Pack": { "1 Month": 149, "3 Months": 420, "6 Months": 810, "12 Months": 1580 },
    "3-Pack": { "1 Month": 199, "3 Months": 560, "6 Months": 1080, "12 Months": 2100 },
  };

  const renderPriceRow = (packType: string, durationKey: string, duration: string) => {
    const gbpAmount = prices[packType as keyof typeof prices][duration as keyof (typeof prices)["1-Pack"]];
    return (
      <div key={duration} className="flex justify-between items-center text-sm">
        <span className="text-foreground">{t(durationKey)}</span>
        <div className="flex items-center gap-2">
          <span className="text-primary font-bold">{formatPrice(gbpAmount)}</span>
          <Button size="sm" variant="outline" onClick={() => handleAddToCart(packType, duration, `£${gbpAmount}`)}>
            <ShoppingCart className="h-3 w-3" />
          </Button>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-background">
      <ServicePageSEO slug="gym-training" />
      <Navigation />
      
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <div className="flex items-center gap-4 mb-6">
            <Dumbbell className="h-12 w-12 text-primary" />
            <h1 className="text-5xl md:text-6xl font-bold text-foreground">
              {t("services.gymTraining")}
            </h1>
          </div>
          <ServiceAvailabilityBadges slug="gym-training" className="mb-6" />
          
          <img 
            src={gymTrainingImage} 
            alt={t("services.gymTraining")} 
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
                  {t("whatWeDo.gymTraining.description")}
                </p>
              </div>
              
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <TrendingUp className="h-6 w-6 text-primary" />
                  <h2 className="text-2xl font-bold text-foreground">{t("servicePages.benefitsInSport")}</h2>
                </div>
                <p className="text-muted-foreground leading-relaxed">
                  {t("whatWeDo.gymTraining.description")}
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
                  {t("whatWeDo.gymTraining.description")}
                </p>
              </div>
            </CardContent>
          </Card>

          <div className="my-8 -mx-4">
            <GymTrainingPillars />
          </div>

          {/* Periodized Monthly Plans */}
          <Card className="bg-card border-primary/50 border-2 mb-6">
            <CardContent className="p-8">
              <h2 className="text-2xl font-bold mb-6 text-foreground">{t("servicePages.periodizedPlans")}</h2>
              <p className="text-muted-foreground mb-6">
                {t("categories.fitnessEnthusiasts.periodizedPlansDesc")}
              </p>
              
              <div className="grid md:grid-cols-3 gap-6 mb-6">
                {/* 1-Pack - Gym Only */}
                <Card className="bg-background/50 border-border">
                  <CardContent className="p-6">
                    <h3 className="text-xl font-bold mb-2 text-foreground">{t("servicePages.gymTraining")}</h3>
                    <div className="inline-block bg-primary/20 text-primary px-3 py-1 rounded-full text-sm font-semibold mb-3">
                      1-Pack
                    </div>
                    <p className="text-sm text-muted-foreground mb-4">
                      {t("categories.fitnessEnthusiasts.trainingDesc")}
                    </p>
                    <ul className="text-xs text-muted-foreground mb-4 space-y-1">
                      <li>✓ {t("categories.fitnessEnthusiasts.weeklyCheckups")}</li>
                      <li>✓ {t("categories.fitnessEnthusiasts.loadAdjustments")}</li>
                    </ul>
                    
                    <div className="space-y-2">
                      {renderPriceRow("1-Pack", "common.1month", "1 Month")}
                      {renderPriceRow("1-Pack", "common.3months", "3 Months")}
                      {renderPriceRow("1-Pack", "common.6months", "6 Months")}
                      {renderPriceRow("1-Pack", "common.12months", "12 Months")}
                    </div>
                  </CardContent>
                </Card>

                {/* 2-Pack */}
                <Card className="bg-background/50 border-primary border-2">
                  <CardContent className="p-6">
                    <h3 className="text-xl font-bold mb-2 text-foreground">{t("servicePages.gymPlusOne")}</h3>
                    <div className="inline-block bg-primary/20 text-primary px-3 py-1 rounded-full text-sm font-semibold mb-3">
                      2-Pack
                    </div>
                    <p className="text-sm text-muted-foreground mb-4">
                      {t("categories.fitnessEnthusiasts.trainingPlusOneDesc")}
                    </p>
                    <ul className="text-xs text-muted-foreground mb-4 space-y-1">
                      <li>✓ {t("categories.fitnessEnthusiasts.weeklyCheckups")}</li>
                      <li>✓ {t("categories.fitnessEnthusiasts.dualTracking")}</li>
                    </ul>
                    
                    <div className="space-y-2">
                      {renderPriceRow("2-Pack", "common.1month", "1 Month")}
                      {renderPriceRow("2-Pack", "common.3months", "3 Months")}
                      {renderPriceRow("2-Pack", "common.6months", "6 Months")}
                      {renderPriceRow("2-Pack", "common.12months", "12 Months")}
                    </div>
                  </CardContent>
                </Card>

                {/* 3-Pack */}
                <Card className="bg-background/50 border-border">
                  <CardContent className="p-6">
                    <h3 className="text-xl font-bold mb-2 text-foreground">{t("servicePages.completePackage")}</h3>
                    <div className="inline-block bg-primary/20 text-primary px-3 py-1 rounded-full text-sm font-semibold mb-3">
                      3-Pack
                    </div>
                    <p className="text-sm text-muted-foreground mb-4">
                      {t("categories.fitnessEnthusiasts.completePackageDesc")}
                    </p>
                    <ul className="text-xs text-muted-foreground mb-4 space-y-1">
                      <li>✓ {t("categories.fitnessEnthusiasts.weeklyCheckups")}</li>
                      <li>✓ {t("categories.fitnessEnthusiasts.completeTracking")}</li>
                    </ul>
                    
                    <div className="space-y-2">
                      {renderPriceRow("3-Pack", "common.1month", "1 Month")}
                      {renderPriceRow("3-Pack", "common.3months", "3 Months")}
                      {renderPriceRow("3-Pack", "common.6months", "6 Months")}
                      {renderPriceRow("3-Pack", "common.12months", "12 Months")}
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="bg-card/50 rounded-lg p-4 border border-border text-center">
                <p className="text-sm font-semibold text-foreground">{t("servicePages.inPersonBenefits")}</p>
              </div>
            </CardContent>
          </Card>

          {/* CTA */}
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

      <SeoLongform ns="gymTraining" />

      <ServiceFaq items={gymFaqs} idPrefix="gym" />

      <ScrollToTop />
      <Footer />
    </div>
  );
};

export default GymTraining;
