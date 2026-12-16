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
import eliteImage1 from "@/assets/elite-athlete-1.webp";
import eliteImage2 from "@/assets/elite-athlete-2.webp";
import { useEffect, useState } from "react";
import { DurationSelectionDialog } from "@/components/DurationSelectionDialog";
import { getElitePriceId, getPremiumElitePriceId } from "@/lib/stripePrices";
import { useTranslation } from "react-i18next";
import { useCurrencyFormat } from "@/hooks/useCurrencyFormat";
import { SEO } from "@/components/SEO";
import { EvaluationAddOnCard } from "@/components/EvaluationAddOnCard";

interface PlanConfig {
  name: string;
  packType: string;
  isPremium: boolean;
  options: { duration: string; price: string; discount?: string }[];
}

const EliteAthletesCategory = () => {
  const { addItem } = useCart();
  const { toast } = useToast();
  const { t } = useTranslation();
  const { formatPrice } = useCurrencyFormat();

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
    "elite-1-pack": {
      name: "Elite 1-Pack",
      packType: "1-Pack",
      isPremium: false,
      options: [
        { duration: "3 Months", price: formatPrice(405), discount: "10% off" },
        { duration: "6 Months", price: formatPrice(765), discount: "15% off" },
        { duration: "12 Months", price: formatPrice(1440), discount: "20% off" },
      ],
    },
    "elite-2-pack": {
      name: "Elite 2-Pack",
      packType: "2-Pack",
      isPremium: false,
      options: [
        { duration: "3 Months", price: formatPrice(675), discount: "10% off" },
        { duration: "6 Months", price: formatPrice(1275), discount: "15% off" },
        { duration: "12 Months", price: formatPrice(2400), discount: "20% off" },
      ],
    },
    "elite-3-pack": {
      name: "Elite 3-Pack",
      packType: "3-Pack",
      isPremium: false,
      options: [
        { duration: "3 Months", price: formatPrice(945), discount: "10% off" },
        { duration: "6 Months", price: formatPrice(1785), discount: "15% off" },
        { duration: "12 Months", price: formatPrice(3360), discount: "20% off" },
      ],
    },
    "premium-1-pack": {
      name: "Premium Elite 1-Pack",
      packType: "1-Pack",
      isPremium: true,
      options: [
        { duration: "3 Months", price: formatPrice(702), discount: "10% off" },
        { duration: "6 Months", price: formatPrice(1326), discount: "15% off" },
        { duration: "12 Months", price: formatPrice(2496), discount: "20% off" },
      ],
    },
    "premium-2-pack": {
      name: "Premium Elite 2-Pack",
      packType: "2-Pack",
      isPremium: true,
      options: [
        { duration: "3 Months", price: formatPrice(1215), discount: "10% off" },
        { duration: "6 Months", price: formatPrice(2295), discount: "15% off" },
        { duration: "12 Months", price: formatPrice(4320), discount: "20% off" },
      ],
    },
    "premium-3-pack": {
      name: "Premium Elite 3-Pack",
      packType: "3-Pack",
      isPremium: true,
      options: [
        { duration: "3 Months", price: formatPrice(1674), discount: "10% off" },
        { duration: "6 Months", price: formatPrice(3162), discount: "15% off" },
        { duration: "12 Months", price: formatPrice(5952), discount: "20% off" },
      ],
    },
  };

  const handleOpenDialog = (packKey: string) => {
    setSelectedPlan(planConfigs[packKey]);
    setDialogOpen(true);
  };

  const handleAddToCart = (duration: string, price: string) => {
    if (!selectedPlan) return;
    const priceId = selectedPlan.isPremium
      ? getPremiumElitePriceId(selectedPlan.packType, duration)
      : getElitePriceId(selectedPlan.packType, duration);
    if (!priceId) {
      toast({ title: t("categoryPages.eliteAthletes.toastErrorTitle"), description: t("categoryPages.eliteAthletes.toastErrorDescription"), variant: "destructive" });
      return;
    }
    addItem({
      id: `elite-${selectedPlan.name}-${duration}`,
      name: `Elite Athlete - ${selectedPlan.name}`,
      price: price,
      duration: duration,
      category: "elite",
      packType: selectedPlan.packType,
      quantity: 1,
      priceId,
    });
    toast({ action: viewCartAction(t("cart.viewCart")), title: t("categoryPages.eliteAthletes.toastAddedTitle"), description: t("categoryPages.eliteAthletes.toastAddedDescription", { name: selectedPlan.name, duration }) });
  };

  // Elite pricing data (GBP base) — 1-month tier hidden per request
  const elitePrices = [
    { key: "1-Pack", prices: [405, 765, 1440] },
    { key: "2-Pack", prices: [675, 1275, 2400] },
    { key: "3-Pack", prices: [945, 1785, 3360] },
  ];
  const premiumPrices = [
    { key: "1-Pack", prices: [702, 1326, 2496] },
    { key: "2-Pack", prices: [1215, 2295, 4320] },
    { key: "3-Pack", prices: [1674, 3162, 5952] },
  ];
  const durations = ["common.3months", "common.6months", "common.12months"];
  const discounts = ["categories.eliteAthletes.off10", "categories.eliteAthletes.off15", "categories.eliteAthletes.off20"];

  const renderPriceList = (pricesArr: number[]) => (
    <div className="space-y-3">
      {pricesArr.map((price, i) => (
        <div key={i} className="flex justify-between items-center">
          <div>
            <span className="text-foreground">{t(durations[i])}</span>
            {discounts[i] && <span className="text-xs text-primary ml-2">({t(discounts[i])})</span>}
          </div>
          <span className="text-2xl font-bold text-primary">{formatPrice(price)}</span>
        </div>
      ))}
    </div>
  );

  const elitePackNames = [
    { dialogKey: "elite-1-pack", label: "1-Pack", title: t("categories.eliteAthletes.singleComponent"), desc: t("categories.eliteAthletes.singleComponentDesc"), features: [
      `1 ${t("categories.eliteAthletes.inPersonSession")}`, t("categories.eliteAthletes.weeklyCheckups"), t("categories.eliteAthletes.detailedNotes"), t("categories.eliteAthletes.continuousAdjustments")
    ]},
    { dialogKey: "elite-2-pack", label: "2-Pack", title: t("categories.eliteAthletes.twoComponents"), desc: t("categories.eliteAthletes.twoComponentsDesc"), features: [
      `2 ${t("categories.eliteAthletes.inPersonSessions")}`, t("categories.eliteAthletes.weeklyCheckups"), t("categories.eliteAthletes.dualTracking"), t("categories.eliteAthletes.integratedAdjustments")
    ]},
    { dialogKey: "elite-3-pack", label: "3-Pack", title: t("categories.eliteAthletes.completePackage"), desc: t("categories.eliteAthletes.completePackageDesc"), features: [
      `3 ${t("categories.eliteAthletes.inPersonSessions")}`, t("categories.eliteAthletes.weeklyCheckups"), t("categories.eliteAthletes.holisticTracking"), t("categories.eliteAthletes.fullIntegration")
    ]},
  ];

  const premiumPackNames = [
    { dialogKey: "premium-1-pack", label: "1-Pack", title: t("categories.eliteAthletes.singleComponent"), desc: t("categories.eliteAthletes.singleComponentDesc"), features: [
      `2 ${t("categories.eliteAthletes.inPersonSessions")}`, t("categories.eliteAthletes.weeklyCheckups"), t("categories.eliteAthletes.detailedNotes"), t("categories.eliteAthletes.premiumSupport")
    ]},
    { dialogKey: "premium-2-pack", label: "2-Pack", title: t("categories.eliteAthletes.twoComponents"), desc: t("categories.eliteAthletes.twoComponentsDesc"), features: [
      `4 ${t("categories.eliteAthletes.inPersonSessions")}`, t("categories.eliteAthletes.weeklyCheckups"), t("categories.eliteAthletes.dualTracking"), t("categories.eliteAthletes.premiumSupport")
    ]},
    { dialogKey: "premium-3-pack", label: "3-Pack", title: t("categories.eliteAthletes.completePackage"), desc: t("categories.eliteAthletes.completePackageDesc"), features: [
      `6 ${t("categories.eliteAthletes.inPersonSessions")}`, t("categories.eliteAthletes.weeklyCheckups"), t("categories.eliteAthletes.holisticTracking"), t("categories.eliteAthletes.premiumSupport")
    ]},
  ];

  const renderPackCard = (pack: typeof elitePackNames[0], pricesArr: number[], highlighted: boolean) => (
    <Card key={pack.dialogKey} className={`bg-card ${highlighted ? 'border-primary border-2' : 'border-border'}`}>
      <CardContent className="p-8">
        <div className="mb-4">
          <span className="text-sm font-semibold text-primary bg-primary/10 px-3 py-1 rounded-full">{pack.label}</span>
        </div>
        <h3 className="text-2xl font-bold mb-4 text-foreground">{pack.title}</h3>
        <p className="text-muted-foreground mb-6">{pack.desc}</p>
        <ul className="space-y-2 text-sm text-muted-foreground mb-6">
          {pack.features.map((f, i) => (
            <li key={i} className="flex items-start"><span className="text-primary mr-2" aria-hidden="true">✓</span><span>{f}</span></li>
          ))}
        </ul>
        {renderPriceList(pricesArr)}
        <Button className="w-full mt-6" onClick={() => handleOpenDialog(pack.dialogKey)}>
          {t("categories.eliteAthletes.selectPlan")}
        </Button>
      </CardContent>
    </Card>
  );

  return (
    <div className="min-h-screen bg-background">
      <SEO
        title={t("categoryPages.eliteAthletes.seoTitle")}
        description={t("categoryPages.eliteAthletes.seoDescription")}
        path="/categories/elite-athletes"
        ogType="product"
      />
      <Navigation />
      <main id="main-content">
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-6xl">
          <h1 className="text-5xl md:text-6xl font-bold mb-6 text-foreground">{t("categories.eliteAthletes.title")}</h1>
          <p className="text-lg text-muted-foreground mb-8">{t("auditPages.eliteIntro")}</p>
          
          <div className="grid md:grid-cols-2 gap-6 mb-8">
            <img src={eliteImage1} width={800} height={600} alt={t("categoryPages.eliteAthletes.imageAlt1")} className="w-full h-64 object-cover rounded-lg shadow-lg" loading="lazy" decoding="async" />
            <img src={eliteImage2} width={800} height={600} alt={t("categoryPages.eliteAthletes.imageAlt2")} className="w-full h-64 object-cover rounded-lg shadow-lg" loading="lazy" decoding="async" />
          </div>
          
          <Card className="bg-card border-border mb-12">
            <CardContent className="p-8">
              <h2 className="text-2xl font-bold mb-4 text-primary">{t("categories.eliteAthletes.whoAreYou")}</h2>
              <p className="text-muted-foreground mb-6 leading-relaxed">{t("categories.eliteAthletes.whoAreYouText")}</p>
              <h2 className="text-2xl font-bold mb-4 text-primary">{t("categories.eliteAthletes.whatThisMeans")}</h2>
              <p className="text-muted-foreground mb-6 leading-relaxed">{t("categories.eliteAthletes.whatThisMeansText")}</p>
              <h2 className="text-2xl font-bold mb-4 text-primary">{t("categories.eliteAthletes.yourBenefits")}</h2>
              <p className="text-muted-foreground leading-relaxed">{t("categories.eliteAthletes.yourBenefitsText")}</p>
            </CardContent>
          </Card>

          <Card className="bg-card border-border mb-12">
            <CardContent className="p-8">
              <h2 className="text-2xl font-bold mb-4 text-foreground">{t("auditPages.who")}</h2>
              <ul className="space-y-2 text-muted-foreground">
                {(t("auditPages.eliteAudience", { returnObjects: true }) as string[]).map((item) => <li key={item}>• {item}</li>)}
              </ul>
            </CardContent>
          </Card>

          <div className="mb-12">
            <EvaluationAddOnCard />
          </div>

          <Card id="pricing" className="bg-card border-primary border-2 mb-12">
            <CardContent className="p-8 text-center">
              <h2 className="text-3xl font-bold mb-4 text-primary">{t("categories.eliteAthletes.eliteTrainingTitle")}</h2>
              <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
                {t("viewPlans.uponRequest", "Available upon request")} — {t("categories.eliteAthletes.unsureContact")}
              </p>
              <Button
                size="lg"
                className="shadow-accent-glow"
                onClick={() => document.getElementById("elite-contact-form")?.scrollIntoView({ behavior: "smooth" })}
              >
                {t("viewPlans.requestQuote", "Request a quote")}
              </Button>
            </CardContent>
          </Card>

          <h2 className="text-3xl font-bold mb-4 text-center text-foreground">{t("categories.eliteAthletes.contactUs")}</h2>
          <p className="text-center text-muted-foreground mb-8 max-w-2xl mx-auto">{t("categories.eliteAthletes.unsureContact")}</p>
          <Card id="elite-contact-form" className="bg-card border-border">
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

      <ServiceVisitInfo service="elite" shared={false} />
      <ScrollToTop />
      </main>
      <Footer />
    </div>
  );
};

export default EliteAthletesCategory;
