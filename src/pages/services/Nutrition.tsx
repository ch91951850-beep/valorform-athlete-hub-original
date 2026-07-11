import { ServicePageSEO, ServiceAvailabilityBadges } from "@/components/ServicePageSEO";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Target, TrendingUp, BarChart3, Apple, ShoppingCart } from "lucide-react";
import nutritionImage from "@/assets/services/nutrition.jpg";
import { Link } from "react-router-dom";
import { useCart } from "@/contexts/CartContext";
import { toast } from "sonner";
import { STRIPE_PRICES } from "@/lib/stripePrices";
import { useTranslation } from "react-i18next";
import { useCurrencyFormat } from "@/hooks/useCurrencyFormat";
import { ServiceFaq } from "@/components/ServiceFaq";
import { NutritionPillars } from "@/components/NutritionPillars";

const nutritionFaqs = [
  {
    q: "How does sports nutrition coaching at Valorform Munich work?",
    a: "We start with a full intake — training load, body composition, food preferences, medical history — then build a periodised nutrition plan aligned with your training blocks. Coaching is 1:1 in Munich or online, with weekly check-ins and monthly recalibration.",
  },
  {
    q: "Can nutrition coaching help me lose fat without losing performance?",
    a: "Yes. We combine mild caloric deficits with adequate protein (typically 1.8–2.2 g/kg) and periodised carbohydrate intake around training sessions, so you preserve muscle mass and aerobic performance while dropping body fat.",
  },
  {
    q: "Do you combine nutrition coaching with body composition and VO2 max testing?",
    a: "Absolutely. Nutrition works best with objective feedback — we recommend combining ongoing coaching with quarterly body composition retests and, for endurance athletes, a VO2 max or lactate retest to confirm your fuelling supports the training.",
  },
];

const Nutrition = () => {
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
      id: `nutrition-${packType.toLowerCase()}-${duration.toLowerCase().replace(" ", "-")}`,
      name: `${t("services.nutrition")} ${packType}`,
      price,
      duration,
      category: "nutrition",
      quantity: 1,
      priceId,
    });
    toast.success(`${t("services.nutrition")} ${packType} (${duration}) ${t("common.hasBeenAdded")}`);
  };

  // EUR base prices — Monthly Nutrition Coaching tiers
  const prices = {
    "1-Pack": { "1 Month": 99, "3 Months": 280, "6 Months": 540, "12 Months": 1050 },
    "2-Pack": { "1 Month": 149, "3 Months": 420, "6 Months": 810, "12 Months": 1580 },
    "3-Pack": { "1 Month": 199, "3 Months": 560, "6 Months": 1080, "12 Months": 2100 },
  };

  const renderPriceRow = (packType: string, durationKey: string, duration: string) => {
    const gbpAmount = prices[packType as keyof typeof prices][duration as keyof (typeof prices)["1-Pack"]];
    return (
      <div key={duration} className="flex justify-between items-center">
        <span className="text-foreground">{t(durationKey)}</span>
        <div className="flex items-center gap-2">
          <span className="text-primary font-bold">{formatPrice(gbpAmount)}</span>
          <Button size="sm" variant="outline" onClick={() => handleAddToCart(packType, duration, `£${gbpAmount}`)}>
            <ShoppingCart className="h-4 w-4" />
          </Button>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-background">
      <ServicePageSEO slug="nutrition" />
      <Navigation />
      
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <div className="flex items-center gap-4 mb-6">
            <Apple className="h-12 w-12 text-primary" />
            <h1 className="text-5xl md:text-6xl font-bold text-foreground">
              {t("services.nutrition")}
            </h1>
          </div>
          <ServiceAvailabilityBadges slug="nutrition" className="mb-6" />
          
          <img 
            src={nutritionImage} 
            alt={t("services.nutrition")} 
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
                  {t("whatWeDo.nutrition.description")}
                </p>
              </div>
              
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <TrendingUp className="h-6 w-6 text-primary" />
                  <h2 className="text-2xl font-bold text-foreground">{t("servicePages.benefitsInSport")}</h2>
                </div>
                <p className="text-muted-foreground leading-relaxed">
                  {t("whatWeDo.nutrition.description")}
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
                  {t("whatWeDo.nutrition.description")}
                </p>
              </div>
            </CardContent>
          </Card>

          <div className="my-8 -mx-4">
            <NutritionPillars />
          </div>

          {/* Periodized Monthly Plans */}
          <div className="mb-6">
            <h2 className="text-3xl font-bold text-center mb-8 text-foreground">{t("servicePages.periodizedPlans")}</h2>
            <p className="text-center text-muted-foreground mb-8 max-w-3xl mx-auto">
              {t("categories.fitnessEnthusiasts.periodizedPlansDesc")}
            </p>
            
            <div className="grid md:grid-cols-3 gap-6">
              {/* 1-Pack */}
              <Card className="bg-card/50 border-border hover:border-primary/50 transition-colors">
                <CardContent className="p-6">
                  <h3 className="text-2xl font-bold mb-2 text-foreground">{t("services.nutrition")}</h3>
                  <div className="inline-block bg-primary/20 text-primary px-3 py-1 rounded-full text-sm font-semibold mb-4">
                    1-Pack
                  </div>
                  <p className="text-muted-foreground mb-4 text-sm">
                    {t("categories.fitnessEnthusiasts.trainingDesc")}
                  </p>
                  <ul className="text-sm text-muted-foreground mb-4 space-y-1">
                    <li>✓ {t("categories.fitnessEnthusiasts.weeklyCheckups")}</li>
                    <li>✓ {t("categories.fitnessEnthusiasts.loadAdjustments")}</li>
                  </ul>
                  
                  <div className="space-y-2 mb-6">
                    {renderPriceRow("1-Pack", "common.1month", "1 Month")}
                    {renderPriceRow("1-Pack", "common.3months", "3 Months")}
                    {renderPriceRow("1-Pack", "common.6months", "6 Months")}
                    {renderPriceRow("1-Pack", "common.12months", "12 Months")}
                  </div>
                </CardContent>
              </Card>

              {/* 2-Pack */}
              <Card className="bg-card border-primary border-2 relative">
                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                  <div className="bg-primary text-primary-foreground px-4 py-1 rounded-full text-sm font-semibold">
                    {t("viewPlans.mostPopular")}
                  </div>
                </div>
                <CardContent className="p-6">
                  <h3 className="text-2xl font-bold mb-2 text-foreground">{t("categories.fitnessEnthusiasts.trainingPlusOne")}</h3>
                  <div className="inline-block bg-primary/20 text-primary px-3 py-1 rounded-full text-sm font-semibold mb-4">
                    2-Pack
                  </div>
                  <p className="text-muted-foreground mb-4 text-sm">
                    {t("categories.fitnessEnthusiasts.trainingPlusOneDesc")}
                  </p>
                  <ul className="text-sm text-muted-foreground mb-4 space-y-1">
                    <li>✓ {t("categories.fitnessEnthusiasts.weeklyCheckups")}</li>
                    <li>✓ {t("categories.fitnessEnthusiasts.dualTracking")}</li>
                  </ul>
                  
                  <div className="space-y-2 mb-6">
                    {renderPriceRow("2-Pack", "common.1month", "1 Month")}
                    {renderPriceRow("2-Pack", "common.3months", "3 Months")}
                    {renderPriceRow("2-Pack", "common.6months", "6 Months")}
                    {renderPriceRow("2-Pack", "common.12months", "12 Months")}
                  </div>
                </CardContent>
              </Card>

              {/* 3-Pack */}
              <Card className="bg-card/50 border-border hover:border-primary/50 transition-colors">
                <CardContent className="p-6">
                  <h3 className="text-2xl font-bold mb-2 text-foreground">{t("categories.fitnessEnthusiasts.completePackage")}</h3>
                  <div className="inline-block bg-primary/20 text-primary px-3 py-1 rounded-full text-sm font-semibold mb-4">
                    3-Pack
                  </div>
                  <p className="text-muted-foreground mb-4 text-sm">
                    {t("categories.fitnessEnthusiasts.completePackageDesc")}
                  </p>
                  <ul className="text-sm text-muted-foreground mb-4 space-y-1">
                    <li>✓ {t("categories.fitnessEnthusiasts.weeklyCheckups")}</li>
                    <li>✓ {t("categories.fitnessEnthusiasts.completeTracking")}</li>
                  </ul>
                  
                  <div className="space-y-2 mb-6">
                    {renderPriceRow("3-Pack", "common.1month", "1 Month")}
                    {renderPriceRow("3-Pack", "common.3months", "3 Months")}
                    {renderPriceRow("3-Pack", "common.6months", "6 Months")}
                    {renderPriceRow("3-Pack", "common.12months", "12 Months")}
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="mt-6 bg-card/50 rounded-lg p-4 border border-border text-center">
              <p className="text-sm font-semibold text-foreground">{t("servicePages.inPersonBenefits")}</p>
            </div>
          </div>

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

      <ServiceFaq items={nutritionFaqs} idPrefix="nutrition" />

      <ScrollToTop />
      <Footer />
    </div>
  );
};

export default Nutrition;
