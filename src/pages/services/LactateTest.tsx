import { viewCartAction } from "@/lib/cartToast";
import { ServiceVisitInfo } from "@/components/ServiceVisitInfo";
import { SERVICE_PRICES } from "@/lib/stripePrices";
import { ServiceKeyFacts, useCoreFaqs } from "@/components/ServiceKeyFacts";
import { ServicePageSEO, ServiceAvailabilityBadges } from "@/components/ServicePageSEO";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { RelatedTools } from "@/components/RelatedTools";
import { ScrollToTop } from "@/components/ScrollToTop";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Target, TrendingUp, BarChart3, Droplet } from "lucide-react";
import lactateTestImage from "@/assets/services/lactate-test.webp";
import { Link } from "react-router-dom";
import { useCart } from "@/contexts/CartContext";
import { useToast } from "@/hooks/use-toast";
import { useTranslation } from "react-i18next";
import { useCurrencyFormat } from "@/hooks/useCurrencyFormat";
import { ComingSoonButton } from "@/components/ComingSoonButton";
import { ServiceFaq } from "@/components/ServiceFaq";
import { LactateTestPillars } from "@/components/LactateTestPillars";

const LactateTest = () => {
  const { t } = useTranslation();
  const { addItem } = useCart();
  const { toast } = useToast();
  const { formatPrice } = useCurrencyFormat();
  const coreFaqs = useCoreFaqs("lactate");
  const lactateFaqs = [...coreFaqs, ...(t("servicePages.lactateTest.faqs", { returnObjects: true }) as { q: string; a: string }[])];

  const handleAddToCart = () => {
    addItem({
      id: "lactate-test-single",
      name: t("services.lactateTest"),
      price: "£100",
      duration: "Single Session",
      category: "service",
      quantity: 1,
      priceId: SERVICE_PRICES["lactate-test"],
    });
    toast({
      action: viewCartAction(t("cart.viewCart")),
      title: t("common.addedToCart"),
      description: `${t("services.lactateTest")} ${t("common.hasBeenAdded")}`,
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <ServicePageSEO slug="lactate-test" />
      <Navigation />
      <main id="main-content">
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <div className="flex items-center gap-4 mb-6">
            <Droplet className="h-12 w-12 text-primary" />
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold text-foreground break-words">
              {t("keyPhrases.h1.lactate")}
            </h1>
          </div>
          <ServiceAvailabilityBadges slug="lactate-test" className="mb-6" />
          
          <img 
            src={lactateTestImage} width={1024} height={576} 
            alt={t("services.lactateTest")} 
            className="w-full h-64 object-cover rounded-lg mb-8 shadow-lg" loading="lazy" decoding="async" />
          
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
                  {t("whatWeDo.lactateTest.description")}
                </p>
              </div>
              
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <TrendingUp className="h-6 w-6 text-primary" />
                  <h2 className="text-2xl font-bold text-foreground">{t("servicePages.benefitsInSport")}</h2>
                </div>
                <p className="text-muted-foreground leading-relaxed">
                  {t("servicePages.lactateBenefits")}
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
                  {t("servicePages.lactateImpact")}
                </p>
              </div>
            </CardContent>
          </Card>


          <div className="my-8 -mx-4">
            <LactateTestPillars />
          </div>

          <Card className="bg-card border-primary/50 border-2 mb-6">
            <CardContent className="p-8">
              <h2 className="text-2xl font-bold mb-6 text-foreground">{t("servicePages.pricing")}</h2>
              
              <div className="bg-background/50 rounded-lg p-6 mb-4">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="text-xl font-semibold text-foreground mb-1">{t("services.lactateTest")}</h3>
                    <p className="text-muted-foreground">{t("whatWeDo.lactateTest.description")}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-4xl font-bold text-primary whitespace-nowrap">{formatPrice(129)}</p>
                    <p className="text-sm text-muted-foreground">{t("servicePages.perTest")}</p>
                  </div>
                </div>
              </div>

              <div className="bg-primary/5 rounded-lg p-6 mb-6 border border-primary/20">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="text-xl font-semibold text-foreground mb-1">{t("servicePages.lactateVo2Combo")}</h3>
                    <p className="text-muted-foreground">{t("servicePages.comboDescription")}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-muted-foreground line-through">{formatPrice(258)}</p>
                    <p className="text-4xl font-bold text-primary whitespace-nowrap">{formatPrice(229)}</p>
                    <p className="text-sm text-primary font-semibold">{t("servicePages.saveAmount", { amount: formatPrice(29) })}</p>
                  </div>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-3">
                <ComingSoonButton />
                <ComingSoonButton />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card/50 border-border">
            <CardContent className="p-6 text-center">
              <p className="text-muted-foreground">
                {t("servicePages.seriousAboutPerformance")}{" "}
                <Link to="/categories/elite-athletes" className="text-primary hover:underline font-semibold">
                  {t("nav.eliteAthletes")}
                </Link>
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      <ServiceKeyFacts service="lactate" />

      <ServiceFaq title={t("servicePages.lactateTest.faqTitle")} items={lactateFaqs} idPrefix="lactate" />

      <ServiceVisitInfo service="lactateTest" />
      <ScrollToTop />
      <RelatedTools serviceSlug="lactate-test" />
      </main>
      <Footer />
    </div>
  );
};

export default LactateTest;
