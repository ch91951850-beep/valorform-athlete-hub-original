import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { ContactForm } from "@/components/ContactForm";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useCart } from "@/contexts/CartContext";
import athleticImage from "@/assets/services/athletic-training.jpg";
import { useEffect } from "react";
import { useCurrencyFormat } from "@/hooks/useCurrencyFormat";
import { SEO } from "@/components/SEO";
import { EvaluationAddOnCard } from "@/components/EvaluationAddOnCard";
import { useTranslation } from "react-i18next";

const AthleticTrainingCategory = () => {
  const { toast } = useToast();
  const { addItem } = useCart();
  const { formatPrice } = useCurrencyFormat();
  const { t } = useTranslation();

  useEffect(() => {
    if (window.location.hash === "#pricing") {
      setTimeout(() => {
        document.getElementById("pricing")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 100);
    }
  }, []);

  const soloPricing = [
    { name: "1 Session", gbp: 95 },
    { name: "5 Pack", gbp: 449, savingsGbp: 26 },
    { name: "10 Pack", gbp: 849, savingsGbp: 101 },
    { name: "20 Pack", gbp: 1599, savingsGbp: 301 },
  ];
  const dualForcePricing = [
    { name: "1 Session", gbp: 145, savingsGbp: 0 },
    { name: "5 Pack", gbp: 689, savingsGbp: 36 },
    { name: "10 Pack", gbp: 1299, savingsGbp: 151 },
    { name: "20 Pack", gbp: 2399, savingsGbp: 501 },
  ];
  const eliteTrioPricing = [
    { name: "1 Session", gbp: 180, savingsGbp: 0 },
    { name: "5 Pack", gbp: 849, savingsGbp: 51 },
    { name: "10 Pack", gbp: 1599, savingsGbp: 201 },
    { name: "20 Pack", gbp: 2999, savingsGbp: 601 },
  ];

  const handleAddToCart = (name: string, duration: string, price: string) => {
    addItem({
      id: `athletic-${name.replace(/\s+/g, "-")}-${duration}`,
      name,
      price,
      duration,
      category: "football",
      quantity: 1,
    });
    toast({ title: "Added to cart!", description: `${name} (${duration}) has been added to your cart.` });
  };

  const renderGrid = (
    items: { name: string; gbp: number; savingsGbp?: number }[],
    prefix: string,
  ) => (
    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {items.map((item) => (
        <div key={item.name} className="bg-background/50 rounded-lg p-4 text-center border border-border">
          <h4 className="font-semibold text-foreground mb-2">{item.name}</h4>
          <p className="text-3xl font-bold text-primary mb-1">{formatPrice(item.gbp)}</p>
          {item.savingsGbp ? (
            <p className="text-sm text-green-500 font-semibold mb-3">
              {t("categoryPricing.saveVsSolo", { amount: formatPrice(item.savingsGbp) })}
            </p>
          ) : (
            <p className="mb-3">{item.name === "1 Session" ? <span className="text-xs text-muted-foreground">{t("categoryPricing.perSession")}</span> : null}</p>
          )}
          <Button size="sm" className="w-full" onClick={() => handleAddToCart(`${prefix} ${item.name}`, item.name, `£${item.gbp}`)}>
            {t("categoryPricing.addToCart")}
          </Button>
        </div>
      ))}
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      <SEO
        title="Athletic Training — Speed, Power & Conditioning | Valorform"
        description="Sport-agnostic athletic performance training: speed, power, agility and conditioning. Solo, Dual or Trio packs from 1 to 20 sessions."
        path="/categories/athletic-training"
        ogType="product"
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "Service",
          name: "Athletic Training",
          provider: { "@type": "Organization", name: "Valorform" },
          areaServed: "Worldwide",
          description: "Sport-agnostic athletic performance training — speed, power, agility and conditioning.",
          offers: { "@type": "Offer", price: "95", priceCurrency: "EUR" },
        }}
      />
      <Navigation />

      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <h1 className="text-5xl md:text-6xl font-bold mb-6 text-foreground">{t("services.athleticTraining")}</h1>

          <img
            src={athleticImage}
            alt={t("services.athleticTraining")}
            width={1024}
            height={576}
            loading="lazy"
            className="w-full h-64 object-cover rounded-lg mb-8 shadow-lg"
          />

          <Card className="bg-card border-border mb-12">
            <CardContent className="p-8">
              <h2 className="text-2xl font-bold mb-4 text-primary">What it is</h2>
              <p className="text-muted-foreground mb-6 leading-relaxed">
                Sport-agnostic athletic performance training built around speed, power, agility and conditioning.
                Sessions blend gym-based strength work with on-track sprint mechanics and movement quality drills.
                Athletic training also involves assessing the athlete's movement patterns and running technique to
                identify inefficiencies and unlock cleaner, faster, more durable performance.
              </p>
              <h2 className="text-2xl font-bold mb-4 text-primary">Why it matters</h2>
              <p className="text-muted-foreground mb-6 leading-relaxed">
                Whether you compete in any sport or want to move better and run faster, athletic training builds the
                physical foundation that lets technique and tactics actually transfer.
              </p>
              <h2 className="text-2xl font-bold mb-4 text-primary">Who it's for</h2>
              <p className="text-muted-foreground leading-relaxed">
                Athletes from any discipline — runners, basketballers, tennis players, combat athletes — looking for
                structured S&C work, plus motivated amateurs who want to train like one.
              </p>
            </CardContent>
          </Card>

          <div className="mb-8">
            <EvaluationAddOnCard />
          </div>
          <h2 id="pricing" className="text-3xl font-bold mb-8 text-center text-foreground">{t("categoryPricing.pricing")}</h2>

          <Card className="bg-card border-border mb-8">
            <CardContent className="p-8">
              <h3 className="text-2xl font-bold mb-4 text-foreground">{t("viewPlans.athleticSolo")}</h3>
              <p className="text-muted-foreground mb-6">1-on-1 athletic performance coaching.</p>
              {renderGrid(soloPricing, "Athletic Solo")}
            </CardContent>
          </Card>

          <Card className="bg-card border-border mb-8">
            <CardContent className="p-8">
              <h3 className="text-2xl font-bold mb-2 text-foreground">Dual Force</h3>
              <p className="text-sm text-primary font-semibold mb-4">{t("categoryPricing.twoPerSession")}</p>
              <p className="text-muted-foreground mb-6">Train with a partner — split the price-per-person, keep the focus.</p>
              {renderGrid(dualForcePricing, "Athletic Dual")}
            </CardContent>
          </Card>

          <Card className="bg-card border-border mb-8">
            <CardContent className="p-8">
              <h3 className="text-2xl font-bold mb-2 text-foreground">Elite Trio</h3>
              <p className="text-sm text-primary font-semibold mb-4">{t("categoryPricing.threePerSession")}</p>
              <p className="text-muted-foreground mb-6">Small-group athletic training with maximum coach attention.</p>
              {renderGrid(eliteTrioPricing, "Athletic Trio")}
            </CardContent>
          </Card>

          <h2 className="text-3xl font-bold mb-4 text-center text-foreground">{t("categoryPricing.haveQuestions")}</h2>
          <p className="text-center text-muted-foreground mb-8 max-w-2xl mx-auto">
            {t("categoryPricing.notSureWhichPack")}
          </p>
          <ContactForm />
        </div>
      </div>

      <ScrollToTop />
      <Footer />
    </div>
  );
};

export default AthleticTrainingCategory;
