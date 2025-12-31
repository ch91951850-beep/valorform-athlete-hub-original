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

const Nutrition = () => {
  const { t } = useTranslation();
  const { addItem } = useCart();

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

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <div className="flex items-center gap-4 mb-6">
            <Apple className="h-12 w-12 text-primary" />
            <h1 className="text-5xl md:text-6xl font-bold text-foreground">
              {t("services.nutrition")}
            </h1>
          </div>
          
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

          {/* Periodized Monthly Plans */}
          <div className="mb-6">
            <h2 className="text-3xl font-bold text-center mb-8 text-foreground">{t("servicePages.periodizedPlans")}</h2>
            <p className="text-center text-muted-foreground mb-8 max-w-3xl mx-auto">
              {t("categories.fitnessEnthusiasts.periodizedPlansDesc")}
            </p>
            
            <div className="grid md:grid-cols-3 gap-6">
              {/* 1-Pack - Nutrition Only */}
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
                    <li>✓ {t("categories.fitnessEnthusiasts.inPerson6mo")}</li>
                    <li>✓ {t("categories.fitnessEnthusiasts.inPerson12mo")}</li>
                  </ul>
                  
                  <div className="space-y-2 mb-6">
                    <div className="flex justify-between items-center">
                      <span className="text-foreground">{t("common.1month")}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-primary font-bold">£65</span>
                        <Button size="sm" variant="outline" onClick={() => handleAddToCart("1-Pack", "1 Month", "£65")}>
                          <ShoppingCart className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-foreground">{t("common.3months")}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-primary font-bold">£175</span>
                        <Button size="sm" variant="outline" onClick={() => handleAddToCart("1-Pack", "3 Months", "£175")}>
                          <ShoppingCart className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-foreground">{t("common.6months")}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-primary font-bold">£320</span>
                        <Button size="sm" variant="outline" onClick={() => handleAddToCart("1-Pack", "6 Months", "£320")}>
                          <ShoppingCart className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-foreground">{t("common.12months")}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-primary font-bold">£620</span>
                        <Button size="sm" variant="outline" onClick={() => handleAddToCart("1-Pack", "12 Months", "£620")}>
                          <ShoppingCart className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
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
                    <li>✓ {t("categories.fitnessEnthusiasts.inPerson6mo")}</li>
                    <li>✓ {t("categories.fitnessEnthusiasts.inPerson12mo")}</li>
                  </ul>
                  
                  <div className="space-y-2 mb-6">
                    <div className="flex justify-between items-center">
                      <span className="text-foreground">{t("common.1month")}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-primary font-bold">£110</span>
                        <Button size="sm" variant="outline" onClick={() => handleAddToCart("2-Pack", "1 Month", "£110")}>
                          <ShoppingCart className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-foreground">{t("common.3months")}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-primary font-bold">£295</span>
                        <Button size="sm" variant="outline" onClick={() => handleAddToCart("2-Pack", "3 Months", "£295")}>
                          <ShoppingCart className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-foreground">{t("common.6months")}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-primary font-bold">£545</span>
                        <Button size="sm" variant="outline" onClick={() => handleAddToCart("2-Pack", "6 Months", "£545")}>
                          <ShoppingCart className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-foreground">{t("common.12months")}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-primary font-bold">£1050</span>
                        <Button size="sm" variant="outline" onClick={() => handleAddToCart("2-Pack", "12 Months", "£1050")}>
                          <ShoppingCart className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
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
                    <li>✓ {t("categories.fitnessEnthusiasts.inPerson6mo")}</li>
                    <li>✓ {t("categories.fitnessEnthusiasts.inPerson12mo")}</li>
                  </ul>
                  
                  <div className="space-y-2 mb-6">
                    <div className="flex justify-between items-center">
                      <span className="text-foreground">{t("common.1month")}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-primary font-bold">£130</span>
                        <Button size="sm" variant="outline" onClick={() => handleAddToCart("3-Pack", "1 Month", "£130")}>
                          <ShoppingCart className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-foreground">{t("common.3months")}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-primary font-bold">£370</span>
                        <Button size="sm" variant="outline" onClick={() => handleAddToCart("3-Pack", "3 Months", "£370")}>
                          <ShoppingCart className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-foreground">{t("common.6months")}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-primary font-bold">£680</span>
                        <Button size="sm" variant="outline" onClick={() => handleAddToCart("3-Pack", "6 Months", "£680")}>
                          <ShoppingCart className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-foreground">{t("common.12months")}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-primary font-bold">£1200</span>
                        <Button size="sm" variant="outline" onClick={() => handleAddToCart("3-Pack", "12 Months", "£1200")}>
                          <ShoppingCart className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="mt-6 bg-card/50 rounded-lg p-6 border border-border">
              <h4 className="font-semibold text-foreground mb-3">{t("servicePages.inPersonBenefits")}</h4>
              <ul className="text-sm text-muted-foreground space-y-2">
                <li>• <span className="font-semibold text-foreground">{t("servicePages.techniqueCheck")}</span> {t("servicePages.techniqueCheckDesc")}</li>
                <li>• <span className="font-semibold text-foreground">{t("servicePages.performanceTesting")}</span> {t("servicePages.performanceTestingDesc")}</li>
                <li>• <span className="font-semibold text-foreground">{t("servicePages.motivation")}</span> {t("servicePages.motivationDesc")}</li>
                <li>• <span className="font-semibold text-foreground">{t("servicePages.eliteFeedback")}</span> {t("servicePages.eliteFeedbackDesc")}</li>
              </ul>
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

      <ScrollToTop />
      <Footer />
    </div>
  );
};

export default Nutrition;
