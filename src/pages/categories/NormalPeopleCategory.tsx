import { viewCartAction } from "@/lib/cartToast";
import { ServiceVisitInfo } from "@/components/ServiceVisitInfo";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { ContactForm } from "@/components/ContactForm";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useCart } from "@/contexts/CartContext";
import { useToast } from "@/hooks/use-toast";
import { useEffect, useState } from "react";
import normalTraining1 from "@/assets/normal-training-1.webp";
import { DurationSelectionDialog } from "@/components/DurationSelectionDialog";
import { useTranslation } from "react-i18next";
import { useCurrencyFormat } from "@/hooks/useCurrencyFormat";
import { SEO } from "@/components/SEO";
import { EvaluationAddOnCard } from "@/components/EvaluationAddOnCard";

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
        { duration: t("common.3months"), price: formatPrice(175) },
        { duration: t("common.6months"), price: formatPrice(320) },
        { duration: t("common.12months"), price: formatPrice(620) },
      ],
    },
    "2-Pack": {
      name: "Fitness Enthusiast - Training + One More",
      packType: "2-Pack: Training + Nutrition OR Psychology",
      options: [
        { duration: t("common.3months"), price: formatPrice(295) },
        { duration: t("common.6months"), price: formatPrice(545) },
        { duration: t("common.12months"), price: formatPrice(1050) },
      ],
    },
    "3-Pack": {
      name: "Fitness Enthusiast - Complete Package",
      packType: "3-Pack: Training + Nutrition + Psychology",
      options: [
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
      action: viewCartAction(t("cart.viewCart")),
      title: t("common.addedToCart"),
      description: `${selectedPlan.name} (${duration}) ${t("common.hasBeenAdded")}`,
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <SEO
        title={t("categoryPages.normalPeople.seoTitle")}
        description={t("categoryPages.normalPeople.seoDescription")}
        path="/categories/normal-people"
        ogType="product"
      />
      <Navigation />
      <main id="main-content">
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-6xl">
          <h1 className="text-5xl md:text-6xl font-bold mb-6 text-foreground">
            {t("categories.fitnessEnthusiasts.title")}
          </h1>
          <p className="text-lg text-muted-foreground mb-8">{t("auditPages.fitnessIntro")}</p>

          <div className="mb-12 rounded-xl overflow-hidden">
            <img 
              src={normalTraining1} width={800} height={600} 
              alt={t("categoryPages.normalPeople.imageAlt")} 
              className="w-full h-64 md:h-96 object-cover" loading="lazy" decoding="async" />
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

          <Card className="bg-card border-border mb-12">
            <CardContent className="p-8">
              <h2 className="text-2xl font-bold mb-4 text-foreground">{t("auditPages.who")}</h2>
              <ul className="space-y-2 text-muted-foreground">
                {(t("auditPages.fitnessAudience", { returnObjects: true }) as string[]).map((item) => <li key={item}>• {item}</li>)}
              </ul>
            </CardContent>
          </Card>

          <div className="mb-12">
            <EvaluationAddOnCard />
          </div>

          <Card id="pricing" className="bg-card border-primary border-2 mb-12">
            <CardContent className="p-8 text-center">
              <h2 className="text-3xl font-bold mb-4 text-primary">{t("categories.fitnessEnthusiasts.periodizedPlans")}</h2>
              <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
                {t("viewPlans.uponRequest", "Available upon request")} — {t("categories.fitnessEnthusiasts.unsureContact")}
              </p>
              <Button
                size="lg"
                className="shadow-accent-glow"
                onClick={() => document.getElementById("contact-form")?.scrollIntoView({ behavior: "smooth" })}
              >
                {t("viewPlans.requestQuote", "Request a quote")}
              </Button>
            </CardContent>
          </Card>

          <h2 className="text-3xl font-bold mb-4 text-center text-foreground">
            {t("categories.fitnessEnthusiasts.contactUs")}
          </h2>
          <p className="text-center text-muted-foreground mb-8 max-w-2xl mx-auto">
            {t("categories.fitnessEnthusiasts.unsureContact")}
          </p>

          <Card id="contact-form" className="bg-card border-border">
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

      <ServiceVisitInfo service="fitness" shared={false} />
      <ScrollToTop />
      </main>
      <Footer />
    </div>
  );
};

export default NormalPeopleCategory;