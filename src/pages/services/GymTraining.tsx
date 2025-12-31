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

const GymTraining = () => {
  const { t } = useTranslation();
  const { addItem } = useCart();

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

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <div className="flex items-center gap-4 mb-6">
            <Dumbbell className="h-12 w-12 text-primary" />
            <h1 className="text-5xl md:text-6xl font-bold text-foreground">
              {t("services.gymTraining")}
            </h1>
          </div>
          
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
                      <li>✓ {t("categories.fitnessEnthusiasts.inPerson6mo")}</li>
                      <li>✓ {t("categories.fitnessEnthusiasts.inPerson12mo")}</li>
                    </ul>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-foreground">{t("common.1month")}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-primary font-bold">£65</span>
                          <Button size="sm" variant="outline" onClick={() => handleAddToCart("1-Pack", "1 Month", "£65")}>
                            <ShoppingCart className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-foreground">{t("common.3months")}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-primary font-bold">£175</span>
                          <Button size="sm" variant="outline" onClick={() => handleAddToCart("1-Pack", "3 Months", "£175")}>
                            <ShoppingCart className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-foreground">{t("common.6months")}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-primary font-bold">£320</span>
                          <Button size="sm" variant="outline" onClick={() => handleAddToCart("1-Pack", "6 Months", "£320")}>
                            <ShoppingCart className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-foreground">{t("common.12months")}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-primary font-bold">£620</span>
                          <Button size="sm" variant="outline" onClick={() => handleAddToCart("1-Pack", "12 Months", "£620")}>
                            <ShoppingCart className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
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
                      <li>✓ {t("categories.fitnessEnthusiasts.inPerson6mo")}</li>
                      <li>✓ {t("categories.fitnessEnthusiasts.inPerson12mo")}</li>
                    </ul>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-foreground">{t("common.1month")}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-primary font-bold">£110</span>
                          <Button size="sm" variant="outline" onClick={() => handleAddToCart("2-Pack", "1 Month", "£110")}>
                            <ShoppingCart className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-foreground">{t("common.3months")}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-primary font-bold">£295</span>
                          <Button size="sm" variant="outline" onClick={() => handleAddToCart("2-Pack", "3 Months", "£295")}>
                            <ShoppingCart className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-foreground">{t("common.6months")}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-primary font-bold">£545</span>
                          <Button size="sm" variant="outline" onClick={() => handleAddToCart("2-Pack", "6 Months", "£545")}>
                            <ShoppingCart className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-foreground">{t("common.12months")}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-primary font-bold">£1050</span>
                          <Button size="sm" variant="outline" onClick={() => handleAddToCart("2-Pack", "12 Months", "£1050")}>
                            <ShoppingCart className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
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
                      <li>✓ {t("categories.fitnessEnthusiasts.inPerson6mo")}</li>
                      <li>✓ {t("categories.fitnessEnthusiasts.inPerson12mo")}</li>
                    </ul>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-foreground">{t("common.1month")}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-primary font-bold">£130</span>
                          <Button size="sm" variant="outline" onClick={() => handleAddToCart("3-Pack", "1 Month", "£130")}>
                            <ShoppingCart className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-foreground">{t("common.3months")}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-primary font-bold">£370</span>
                          <Button size="sm" variant="outline" onClick={() => handleAddToCart("3-Pack", "3 Months", "£370")}>
                            <ShoppingCart className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-foreground">{t("common.6months")}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-primary font-bold">£680</span>
                          <Button size="sm" variant="outline" onClick={() => handleAddToCart("3-Pack", "6 Months", "£680")}>
                            <ShoppingCart className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-foreground">{t("common.12months")}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-primary font-bold">£1200</span>
                          <Button size="sm" variant="outline" onClick={() => handleAddToCart("3-Pack", "12 Months", "£1200")}>
                            <ShoppingCart className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="bg-card/50 rounded-lg p-6 border border-border">
                <h4 className="font-semibold text-foreground mb-3">{t("servicePages.inPersonBenefits")}</h4>
                <ul className="text-sm text-muted-foreground space-y-2">
                  <li>• <span className="font-semibold text-foreground">{t("servicePages.techniqueCheck")}</span> {t("servicePages.techniqueCheckDesc")}</li>
                  <li>• <span className="font-semibold text-foreground">{t("servicePages.performanceTesting")}</span> {t("servicePages.performanceTestingDesc")}</li>
                  <li>• <span className="font-semibold text-foreground">{t("servicePages.motivation")}</span> {t("servicePages.motivationDesc")}</li>
                  <li>• <span className="font-semibold text-foreground">{t("servicePages.eliteFeedback")}</span> {t("servicePages.eliteFeedbackDesc")}</li>
                </ul>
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

      <ScrollToTop />
      <Footer />
    </div>
  );
};

export default GymTraining;
