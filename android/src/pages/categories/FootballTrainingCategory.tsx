import { viewCartAction } from "@/lib/cartToast";
import { KeyServiceLinks } from "@/components/KeyServiceLinks";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { ContactForm } from "@/components/ContactForm";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useCart } from "@/contexts/CartContext";
import footballImage from "@/assets/services/football-training.webp";
import { useEffect, useState } from "react";
import { DurationSelectionDialog } from "@/components/DurationSelectionDialog";
import { useTranslation } from "react-i18next";
import { useCurrencyFormat } from "@/hooks/useCurrencyFormat";
import { SEO } from "@/components/SEO";
import { EvaluationAddOnCard } from "@/components/EvaluationAddOnCard";
import { SeoLongform } from "@/components/SeoLongform";
import { getFootballSessionPriceId } from "@/lib/stripePrices";

interface PlanConfig {
  name: string;
  packType: string;
  options: { duration: string; price: string }[];
}

const FootballTrainingCategory = () => {
  const { toast } = useToast();
  const { addItem } = useCart();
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

  // EUR base prices
  const soloPricing = [
    { name: "1 Session", gbp: 65 },
    { name: "5 Pack", gbp: 299 },
    { name: "10 Pack", gbp: 569 },
    { name: "20 Pack", gbp: 1049 },
  ];

  const dualForcePricing = [
    { name: "1 Session", gbp: 95, savingsGbp: 0 },
    { name: "5 Pack", gbp: 449, savingsGbp: 26 },
    { name: "10 Pack", gbp: 849, savingsGbp: 101 },
    { name: "20 Pack", gbp: 1599, savingsGbp: 301 },
  ];

  const eliteTrioPricing = [
    { name: "1 Session", gbp: 120, savingsGbp: 0 },
    { name: "5 Pack", gbp: 569, savingsGbp: 31 },
    { name: "10 Pack", gbp: 1079, savingsGbp: 121 },
    { name: "20 Pack", gbp: 1999, savingsGbp: 401 },
  ];

  const strikerSpecialPricing = [
    { name: "1 Session", gbp: 85 },
    { name: "5 Pack", gbp: 399 },
    { name: "10 Pack", gbp: 749 },
    { name: "20 Pack", gbp: 1399 },
  ];

  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<PlanConfig | null>(null);

  const monthlyPrices = {
    "1-Pack": [65, 175, 320, 620],
    "2-Pack": [110, 295, 545, 1050],
    "3-Pack": [130, 370, 680, 1200],
  };
  const monthlyDurations = [t("common.1month"), t("common.3months"), t("common.6months"), t("common.12months")];
  const monthlyDurationsRaw = ["1 Month", "3 Months", "6 Months", "12 Months"];

  const planConfigs: Record<string, PlanConfig> = {
    "1-Pack": {
      name: "Football Training - Monthly 1-Pack",
      packType: "1-Pack: Football Training",
      options: monthlyPrices["1-Pack"].map((p, i) => ({ duration: monthlyDurations[i], price: formatPrice(p) })),
    },
    "2-Pack": {
      name: "Football Training - Monthly 2-Pack",
      packType: "2-Pack: Football + Gym OR Nutrition",
      options: monthlyPrices["2-Pack"].map((p, i) => ({ duration: monthlyDurations[i], price: formatPrice(p) })),
    },
    "3-Pack": {
      name: "Football Training - Monthly 3-Pack",
      packType: "3-Pack: Football + Gym + Nutrition",
      options: monthlyPrices["3-Pack"].map((p, i) => ({ duration: monthlyDurations[i], price: formatPrice(p) })),
    },
  };

  const handleOpenDialog = (packKey: string) => {
    setSelectedPlan(planConfigs[packKey]);
    setDialogOpen(true);
  };

  const handleSelectPlan = (duration: string, price: string) => {
    if (!selectedPlan) return;
    handleAddToCart(selectedPlan.name, duration, price);
  };

  const handleAddToCart = (name: string, duration: string, price: string) => {
    addItem({
      id: `football-${name.replace(/\s+/g, '-')}-${duration}`,
      name: name,
      price: price,
      duration: duration,
      category: "football",
      packType: duration === "1 Session" ? name : undefined,
      priceId: duration === "1 Session" ? getFootballSessionPriceId(name, duration) || undefined : undefined,
      mode: "payment",
      quantity: 1,
    });
    toast({ action: viewCartAction(t("cart.viewCart")), title: t("categoryPages.footballTraining.toastAddedTitle"), description: t("categoryPages.footballTraining.toastAddedDescription", { name, duration }) });
  };

  const renderSessionGrid = (items: { name: string; gbp: number; savingsGbp?: number }[], prefix: string) => (
    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {items.map((item) => (
        <div key={item.name} className="bg-background/50 rounded-lg p-4 text-center border border-border">
          <h4 className="font-semibold text-foreground mb-2">{item.name}</h4>
          <p className="text-3xl font-bold text-primary mb-1">{formatPrice(item.gbp)}</p>
          {item.savingsGbp && (
            <p className="text-sm text-green-500 font-semibold mb-3">{t("categories.footballTraining.saveVsSolo", { amount: formatPrice(item.savingsGbp) })}</p>
          )}
          {!item.savingsGbp && item.name === "1 Session" && <p className="text-xs text-muted-foreground mb-3">{t("categories.footballTraining.perHour")}</p>}
          {!item.savingsGbp && item.name !== "1 Session" && <p className="mb-3"></p>}
          <Button size="sm" className="w-full" onClick={() => handleAddToCart(`${prefix} ${item.name}`, item.name, `${item.gbp} €`)}>
            {t("common.addToCart")}
          </Button>
        </div>
      ))}
    </div>
  );

  const renderMonthlyPackCard = (packKey: string, title: string, desc: string, features: string[], highlighted: boolean) => {
    const prices = monthlyPrices[packKey as keyof typeof monthlyPrices];
    return (
      <Card key={packKey} className={`bg-card ${highlighted ? 'border-primary border-2' : 'border-border'}`}>
        <CardContent className="p-8">
          <div className="mb-4">
            <span className="text-sm font-semibold text-primary bg-primary/10 px-3 py-1 rounded-full">{packKey}</span>
          </div>
          <h3 className="text-2xl font-bold mb-4 text-foreground">{title}</h3>
          <p className="text-muted-foreground mb-6">{desc}</p>
          <ul className="space-y-2 text-sm text-muted-foreground mb-6">
            {features.map((f, i) => (
              <li key={i} className="flex items-start"><span className="text-primary mr-2" aria-hidden="true">✓</span><span>{f}</span></li>
            ))}
          </ul>
          <div className="space-y-3">
            {prices.map((price, i) => (
              <div key={i} className="flex justify-between items-center">
                <span className="text-foreground">{monthlyDurations[i]}</span>
                <span className="text-2xl font-bold text-primary">{formatPrice(price)}</span>
              </div>
            ))}
          </div>
          <Button className="w-full mt-6" onClick={() => handleOpenDialog(packKey)}>
            {t("categories.footballTraining.selectPlan")}
          </Button>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="min-h-screen bg-background">
      <SEO
        title={t("categoryPages.footballTraining.seoTitle")}
        description={t("categoryPages.footballTraining.seoDescription")}
        path="/categories/football-training"
        ogType="product"
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "Service",
          name: "Football Training",
          provider: { "@type": "Organization", name: "Valorform" },
          areaServed: "Worldwide",
          offers: { "@type": "Offer", price: "52", priceCurrency: "GBP" },
        }}
      />
      <Navigation />
      <main id="main-content">
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <h1 className="text-5xl md:text-6xl font-bold mb-6 text-foreground">{t("categories.footballTraining.title")}</h1>
          
          <img src={footballImage} width={1024} height={576} alt={t("categoryPages.footballTraining.imageAlt")} className="w-full h-64 object-cover rounded-lg mb-8 shadow-lg" loading="lazy" decoding="async" />
          
          <Card className="bg-card border-border mb-12">
            <CardContent className="p-8">
              <h2 className="text-2xl font-bold mb-4 text-primary">{t("categories.footballTraining.whatIsIt")}</h2>
              <p className="text-muted-foreground mb-6 leading-relaxed">{t("categories.footballTraining.whatIsItText")}</p>
              <h2 className="text-2xl font-bold mb-4 text-primary">{t("categories.footballTraining.whyImportant")}</h2>
              <p className="text-muted-foreground mb-6 leading-relaxed">{t("categories.footballTraining.whyImportantText")}</p>
              <h2 className="text-2xl font-bold mb-4 text-primary">{t("categories.footballTraining.whatIsItFor")}</h2>
              <p className="text-muted-foreground leading-relaxed">{t("categories.footballTraining.whatIsItForText")}</p>
            </CardContent>
          </Card>

          <div className="mb-8">
            <EvaluationAddOnCard />
          </div>
          <h2 id="pricing" className="text-3xl font-bold mb-8 text-center text-foreground">{t("categories.footballTraining.pricingTitle")}</h2>

          <Card className="bg-card border-border mb-8">
            <CardContent className="p-8">
              <h3 className="text-2xl font-bold mb-4 text-foreground">{t("categories.footballTraining.soloAthleteTitle")}</h3>
              <p className="text-muted-foreground mb-6">{t("categories.footballTraining.soloAthleteDesc")}</p>
              {renderSessionGrid(soloPricing, "Solo")}
            </CardContent>
          </Card>

          <Card className="bg-card border-border mb-8">
            <CardContent className="p-8">
              <h3 className="text-2xl font-bold mb-2 text-foreground">{t("categories.footballTraining.dualForceTitle")}</h3>
              <p className="text-sm text-primary font-semibold mb-4">{t("categories.footballTraining.dualForceSubtitle")}</p>
              <p className="text-muted-foreground mb-4">{t("categories.footballTraining.dualForceDesc")}</p>
              <p className="text-sm text-muted-foreground mb-6 italic">{t("categories.footballTraining.dualForceReq")}</p>
              {renderSessionGrid(dualForcePricing, "Dual Force")}
            </CardContent>
          </Card>

          <Card className="bg-card border-border mb-8">
            <CardContent className="p-8">
              <h3 className="text-2xl font-bold mb-2 text-foreground">{t("categories.footballTraining.eliteTrioTitle")}</h3>
              <p className="text-sm text-primary font-semibold mb-4">{t("categories.footballTraining.eliteTrioSubtitle")}</p>
              <p className="text-muted-foreground mb-4">{t("categories.footballTraining.eliteTrioDesc")}</p>
              <p className="text-sm text-muted-foreground mb-6 italic">{t("categories.footballTraining.eliteTrioReq")}</p>
              {renderSessionGrid(eliteTrioPricing, "Elite Trio")}
            </CardContent>
          </Card>

          <Card className="bg-card border-primary border-2 mb-8">
            <CardContent className="p-8">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-2xl font-bold text-foreground">{t("categories.footballTraining.strikerSpecialTitle")}</h3>
                <div className="bg-primary text-primary-foreground px-4 py-1 rounded-full text-sm font-semibold">{t("categories.footballTraining.eliteTraining")}</div>
              </div>
              <p className="text-muted-foreground mb-6">{t("categories.footballTraining.strikerSpecialDesc")}</p>
              {renderSessionGrid(strikerSpecialPricing, "Striker Special")}
            </CardContent>
          </Card>

          {/* Monthly periodized plans hidden per request */}

          <h2 className="text-3xl font-bold mb-4 text-center text-foreground">{t("categories.footballTraining.contactUs")}</h2>
          <p className="text-center text-muted-foreground mb-8 max-w-2xl mx-auto">{t("categories.footballTraining.unsureContact")}</p>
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
        onSelect={handleSelectPlan}
      />

      <SeoLongform ns="footballCategory" />

      <div className="container mx-auto max-w-4xl px-4 pb-16"><KeyServiceLinks /></div>
      <ScrollToTop />
      </main>
      <Footer />
    </div>
  );
};

export default FootballTrainingCategory;
