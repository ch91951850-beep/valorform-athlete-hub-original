import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { ContactForm } from "@/components/ContactForm";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useCart } from "@/contexts/CartContext";
import { useToast } from "@/hooks/use-toast";
import { useEffect, useState } from "react";
import normalTraining1 from "@/assets/normal-training-1.jpg";
import { DurationSelectionDialog } from "@/components/DurationSelectionDialog";
import { useTranslation } from "react-i18next";
import { useCurrencyFormat } from "@/hooks/useCurrencyFormat";

interface PlanConfig {
  name: string;
  packType: string;
  options: { duration: string; price: string }[];
}

const NormalPeopleCategory = () => {
  const { t } = useTranslation();
  const { formatPrice } = useCurrencyFormat();
  const { addItem } = useCart();
  const { toast } = useToast();

  useEffect(() => {
    if (window.location.hash === '#pricing') {
      setTimeout(() => {
        const element = document.getElementById('pricing');
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 100);
    }
  }, []);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<PlanConfig | null>(null);

  const planConfigs: Record<string, PlanConfig> = {
    "1-Pack": {
      name: "Fitness Enthusiast - Training",
      packType: "1-Pack: Training",
      options: [
        { duration: t("common.1month"), price: formatPrice(65) },
        { duration: t("common.3months"), price: formatPrice(175) },
        { duration: t("common.6months"), price: formatPrice(320) },
        { duration: t("common.12months"), price: formatPrice(620) },
      ],
    },
    "2-Pack": {
      name: "Fitness Enthusiast - Training + One More",
      packType: "2-Pack: Training + Nutrition OR Psychology",
      options: [
        { duration: t("common.1month"), price: formatPrice(110) },
        { duration: t("common.3months"), price: formatPrice(295) },
        { duration: t("common.6months"), price: formatPrice(545) },
        { duration: t("common.12months"), price: formatPrice(1050) },
      ],
    },
    "3-Pack": {
      name: "Fitness Enthusiast - Complete Package",
      packType: "3-Pack: Training + Nutrition + Psychology",
      options: [
        { duration: t("common.1month"), price: formatPrice(130) },
        { duration: t("common.3months"), price: formatPrice(370) },
        { duration: t("common.6months"), price: formatPrice(680) },
        { duration: t("common.12months"), price: formatPrice(1200) },
      ],
    },
  };

  const handleOpenDialog = (packKey: string) => {
    setSelectedPlan(planConfigs[packKey]);
    setDialogOpen(true);
  };

  const handleAddToCart = (duration: string, price: string) => {
    if (!selectedPlan) return;
    addItem({
      id: `fitness-${selectedPlan.name}-${duration}`,
      name: selectedPlan.name,
      price: price,
      duration: duration,
      category: "fitness",
      packType: selectedPlan.packType,
      quantity: 1,
    });
    toast({
      title: t("common.addedToCart"),
      description: `${selectedPlan.name} (${duration}) ${t("common.hasBeenAdded")}`,
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-6xl">
          <h1 className="text-5xl md:text-6xl font-bold mb-6 text-foreground">
            {t("categories.fitnessEnthusiasts.title")}
          </h1>

          <div className="mb-12 rounded-xl overflow-hidden">
            <img 
              src={normalTraining1} 
              alt="Fitness training session" 
              className="w-full h-64 md:h-96 object-cover"
            />
          </div>
          
          <Card className="bg-card border-border mb-12">
            <CardContent className="p-8">
              <h2 className="text-2xl font-bold mb-4 text-primary">{t("categories.fitnessEnthusiasts.whoAreYou")}</h2>
              <p className="text-muted-foreground mb-6 leading-relaxed">
                {t("categories.fitnessEnthusiasts.whoAreYouText")}
              </p>
              
              <h2 className="text-2xl font-bold mb-4 text-primary">{t("categories.fitnessEnthusiasts.whatThisMeans")}</h2>
              <p className="text-muted-foreground mb-6 leading-relaxed">
                {t("categories.fitnessEnthusiasts.whatThisMeansText")}
              </p>
              
              <h2 className="text-2xl font-bold mb-4 text-primary">{t("categories.fitnessEnthusiasts.yourBenefits")}</h2>
              <p className="text-muted-foreground leading-relaxed">
                {t("categories.fitnessEnthusiasts.yourBenefitsText")}
              </p>
            </CardContent>
          </Card>

          <h2 id="pricing" className="text-3xl font-bold mb-4 text-center text-foreground">
            {t("categories.fitnessEnthusiasts.periodizedPlans")}
          </h2>
          <p className="text-center text-muted-foreground mb-12 max-w-3xl mx-auto">
            {t("categories.fitnessEnthusiasts.periodizedPlansDesc")}
          </p>

          <div className="grid md:grid-cols-3 gap-6 mb-12">
            {/* 1-Pack: Training */}
            <Card className="bg-card border-border">
              <CardContent className="p-8">
                <div className="mb-4">
                  <span className="text-sm font-semibold text-primary bg-primary/10 px-3 py-1 rounded-full">
                    1-Pack
                  </span>
                </div>
                <h3 className="text-2xl font-bold mb-4 text-foreground">{t("categories.fitnessEnthusiasts.training")}</h3>
                <p className="text-muted-foreground mb-6">
                  {t("categories.fitnessEnthusiasts.trainingDesc")}
                </p>
                <ul className="space-y-2 text-sm text-muted-foreground mb-6">
                  <li className="flex items-start">
                    <span className="text-primary mr-2">✓</span>
                    <span>{t("categories.fitnessEnthusiasts.weeklyCheckups")}</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-primary mr-2">✓</span>
                    <span>{t("categories.fitnessEnthusiasts.loadAdjustments")}</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-primary mr-2">✓</span>
                    <span>{t("categories.fitnessEnthusiasts.inPerson6mo")}</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-primary mr-2">✓</span>
                    <span>{t("categories.fitnessEnthusiasts.inPerson12mo")}</span>
                  </li>
                </ul>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-foreground">{t("common.1month")}</span>
                    <span className="text-2xl font-bold text-primary">{formatPrice(65)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-foreground">{t("common.3months")}</span>
                    <span className="text-2xl font-bold text-primary">{formatPrice(175)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-foreground">{t("common.6months")}</span>
                    <span className="text-2xl font-bold text-primary">{formatPrice(320)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-foreground">{t("common.12months")}</span>
                    <span className="text-2xl font-bold text-primary">{formatPrice(620)}</span>
                  </div>
                </div>
                <Button 
                  className="w-full mt-6"
                  onClick={() => handleOpenDialog("1-Pack")}
                >
                  {t("categories.fitnessEnthusiasts.selectPlan")}
                </Button>
              </CardContent>
            </Card>

            {/* 2-Pack: Training + One More */}
            <Card className="bg-card border-primary border-2">
              <CardContent className="p-8">
                <div className="mb-4">
                  <span className="text-sm font-semibold text-primary bg-primary/10 px-3 py-1 rounded-full">
                    2-Pack
                  </span>
                </div>
                <h3 className="text-2xl font-bold mb-4 text-foreground">{t("categories.fitnessEnthusiasts.trainingPlusOne")}</h3>
                <p className="text-muted-foreground mb-6">
                  {t("categories.fitnessEnthusiasts.trainingPlusOneDesc")}
                </p>
                <ul className="space-y-2 text-sm text-muted-foreground mb-6">
                  <li className="flex items-start">
                    <span className="text-primary mr-2">✓</span>
                    <span>{t("categories.fitnessEnthusiasts.weeklyCheckups")}</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-primary mr-2">✓</span>
                    <span>{t("categories.fitnessEnthusiasts.dualTracking")}</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-primary mr-2">✓</span>
                    <span>{t("categories.fitnessEnthusiasts.inPerson6mo")}</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-primary mr-2">✓</span>
                    <span>{t("categories.fitnessEnthusiasts.inPerson12mo")}</span>
                  </li>
                </ul>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-foreground">{t("common.1month")}</span>
                    <span className="text-2xl font-bold text-primary">{formatPrice(110)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-foreground">{t("common.3months")}</span>
                    <span className="text-2xl font-bold text-primary">{formatPrice(295)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-foreground">{t("common.6months")}</span>
                    <span className="text-2xl font-bold text-primary">{formatPrice(545)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-foreground">{t("common.12months")}</span>
                    <span className="text-2xl font-bold text-primary">{formatPrice(1050)}</span>
                  </div>
                </div>
                <Button 
                  className="w-full mt-6"
                  onClick={() => handleOpenDialog("2-Pack")}
                >
                  {t("categories.fitnessEnthusiasts.selectPlan")}
                </Button>
              </CardContent>
            </Card>

            {/* 3-Pack: Complete Package */}
            <Card className="bg-card border-border">
              <CardContent className="p-8">
                <div className="mb-4">
                  <span className="text-sm font-semibold text-primary bg-primary/10 px-3 py-1 rounded-full">
                    3-Pack
                  </span>
                </div>
                <h3 className="text-2xl font-bold mb-4 text-foreground">{t("categories.fitnessEnthusiasts.completePackage")}</h3>
                <p className="text-muted-foreground mb-6">
                  {t("categories.fitnessEnthusiasts.completePackageDesc")}
                </p>
                <ul className="space-y-2 text-sm text-muted-foreground mb-6">
                  <li className="flex items-start">
                    <span className="text-primary mr-2">✓</span>
                    <span>{t("categories.fitnessEnthusiasts.weeklyCheckups")}</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-primary mr-2">✓</span>
                    <span>{t("categories.fitnessEnthusiasts.completeTracking")}</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-primary mr-2">✓</span>
                    <span>{t("categories.fitnessEnthusiasts.inPerson6mo")}</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-primary mr-2">✓</span>
                    <span>{t("categories.fitnessEnthusiasts.inPerson12mo")}</span>
                  </li>
                </ul>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-foreground">{t("common.1month")}</span>
                    <span className="text-2xl font-bold text-primary">{formatPrice(130)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-foreground">{t("common.3months")}</span>
                    <span className="text-2xl font-bold text-primary">{formatPrice(370)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-foreground">{t("common.6months")}</span>
                    <span className="text-2xl font-bold text-primary">{formatPrice(680)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-foreground">{t("common.12months")}</span>
                    <span className="text-2xl font-bold text-primary">{formatPrice(1200)}</span>
                  </div>
                </div>
                <Button 
                  className="w-full mt-6"
                  onClick={() => handleOpenDialog("3-Pack")}
                >
                  {t("categories.fitnessEnthusiasts.selectPlan")}
                </Button>
              </CardContent>
            </Card>
          </div>

          <div className="bg-card border border-border rounded-lg p-6 mb-12">
            <h3 className="text-xl font-bold mb-3 text-foreground">{t("categories.fitnessEnthusiasts.inPersonBenefits")}</h3>
            <p className="text-muted-foreground mb-4">
              {t("categories.fitnessEnthusiasts.inPersonBenefitsDesc")}
            </p>
            <ul className="grid md:grid-cols-2 gap-3 text-muted-foreground">
              <li className="flex items-start">
                <span className="text-primary mr-2">•</span>
                <span>{t("categories.fitnessEnthusiasts.techniqueChecks")}</span>
              </li>
              <li className="flex items-start">
                <span className="text-primary mr-2">•</span>
                <span>{t("categories.fitnessEnthusiasts.performanceTesting")}</span>
              </li>
              <li className="flex items-start">
                <span className="text-primary mr-2">•</span>
                <span>{t("categories.fitnessEnthusiasts.motivation")}</span>
              </li>
              <li className="flex items-start">
                <span className="text-primary mr-2">•</span>
                <span>{t("categories.fitnessEnthusiasts.eliteFeedback")}</span>
              </li>
            </ul>
          </div>

          <h2 className="text-3xl font-bold mb-4 text-center text-foreground">
            {t("categories.fitnessEnthusiasts.contactUs")}
          </h2>
          <p className="text-center text-muted-foreground mb-8 max-w-2xl mx-auto">
            {t("categories.fitnessEnthusiasts.unsureContact")}
          </p>

          <Card className="bg-card border-border">
            <CardContent className="p-8">
              <ContactForm showCategorySelection={true} />
            </CardContent>
          </Card>
        </div>
      </div>

      <DurationSelectionDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        planName={selectedPlan?.name || ""}
        packType={selectedPlan?.packType || ""}
        options={selectedPlan?.options || []}
        onSelect={handleAddToCart}
      />

      <ScrollToTop />
      <Footer />
    </div>
  );
};

export default NormalPeopleCategory;