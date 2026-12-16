import { viewCartAction } from "@/lib/cartToast";
import { ServiceVisitInfo } from "@/components/ServiceVisitInfo";
import { SERVICE_PRICES } from "@/lib/stripePrices";
import { ServiceKeyFacts, useCoreFaqs } from "@/components/ServiceKeyFacts";
import { Link } from "react-router-dom";
import { ServicePageSEO, ServiceAvailabilityBadges } from "@/components/ServicePageSEO";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { RelatedTools } from "@/components/RelatedTools";
import { ScrollToTop } from "@/components/ScrollToTop";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useCart } from "@/contexts/CartContext";
import { useToast } from "@/hooks/use-toast";
import { Activity, TrendingUp, Target, BarChart3 } from "lucide-react";
import vo2MaxImage from "@/assets/services/vo2-max.webp";
import { useTranslation } from "react-i18next";
import { useCurrencyFormat } from "@/hooks/useCurrencyFormat";
import { ComingSoonButton } from "@/components/ComingSoonButton";
import { Helmet } from "react-helmet-async";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { TestingDayTimeline } from "@/components/TestingDayTimeline";

const VO2Max = () => {
  const { t } = useTranslation();
  const { addItem } = useCart();
  const { toast } = useToast();
  const { formatPrice } = useCurrencyFormat();
  const coreFaqs = useCoreFaqs("vo2");
  const vo2Faqs = [...coreFaqs, ...(t("servicePages.vo2Max.faqs", { returnObjects: true }) as { q: string; a: string }[])];

  const handleAddToCart = () => {
    addItem({
      id: "vo2max-test-single",
      name: t("services.vo2Max"),
      price: "£100",
      duration: "Single Session",
      category: "service",
      quantity: 1,
      priceId: SERVICE_PRICES["vo2max-test"],
    });
    toast({
      action: viewCartAction(t("cart.viewCart")),
      title: t("common.addedToCart"),
      description: `${t("services.vo2Max")} ${t("common.hasBeenAdded")}`,
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <ServicePageSEO slug="vo2-max" />
      <Navigation />
      <main id="main-content">
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <div className="flex items-center gap-4 mb-6">
            <Activity className="h-12 w-12 text-primary" />
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold text-foreground break-words">
              {t("keyPhrases.h1.vo2")}
            </h1>
          </div>
          <ServiceAvailabilityBadges slug="vo2-max" className="mb-6" />
          
          <img 
            src={vo2MaxImage} width={800} height={533} 
            alt={t("services.vo2Max")} 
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
                  {t("whatWeDo.vo2Max.description")}
                </p>
              </div>
              
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <TrendingUp className="h-6 w-6 text-primary" />
                  <h2 className="text-2xl font-bold text-foreground">{t("servicePages.benefitsInSport")}</h2>
                </div>
                <p className="text-muted-foreground leading-relaxed">
                  {t("servicePages.vo2Benefits")}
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
                  {t("servicePages.vo2Impact")}
                </p>
              </div>
            </CardContent>
          </Card>


          <div className="my-8 -mx-4">
            <TestingDayTimeline />
          </div>


          <Card className="bg-card border-primary/50 border-2 mb-6">
            <CardContent className="p-8">
              <h2 className="text-2xl font-bold mb-6 text-foreground">{t("servicePages.pricing")}</h2>
              
              <div className="bg-background/50 rounded-lg p-6 mb-4">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="text-xl font-semibold text-foreground mb-1">{t("services.vo2Max")}</h3>
                    <p className="text-muted-foreground">{t("whatWeDo.vo2Max.description")}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-4xl font-bold text-primary whitespace-nowrap">{formatPrice(149)}</p>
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
                    <p className="text-sm text-muted-foreground line-through">{formatPrice(278)}</p>
                    <p className="text-4xl font-bold text-primary whitespace-nowrap">{formatPrice(229)}</p>
                    <p className="text-sm text-primary font-semibold">{t("servicePages.saveAmount", { amount: formatPrice(49) })}</p>
                  </div>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-3">
                <ComingSoonButton />
                <ComingSoonButton />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="-mx-4"><ServiceKeyFacts service="vo2" /></div>

        <div className="max-w-4xl mx-auto mt-10">
          <h2 className="text-3xl font-bold mb-4 text-foreground">
            {t("servicePages.vo2Max.faqTitle")}
          </h2>
          <Accordion type="single" collapsible className="w-full mb-8">
            {vo2Faqs.map((f, i) => (
              <AccordionItem key={i} value={`vo2-${i}`}>
                <AccordionTrigger className="text-left">{f.q}</AccordionTrigger>
                <AccordionContent className="text-muted-foreground">{f.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>

          <p className="text-muted-foreground text-center">
            {t("servicePages.vo2Max.newToVo2")}{" "}
            <Link to="/guides/vo2-max" className="text-primary font-semibold underline">
              {t("servicePages.vo2Max.readGuide")}
            </Link>
            .
          </p>

          <Helmet>
            <script type="application/ld+json">
              {JSON.stringify({
                "@context": "https://schema.org",
                "@type": "FAQPage",
                mainEntity: vo2Faqs.map((f) => ({
                  "@type": "Question",
                  name: f.q,
                  acceptedAnswer: { "@type": "Answer", text: f.a },
                })),
              })}
            </script>
          </Helmet>
        </div>
      </div>

      <ServiceVisitInfo service="vo2Max" />
      <ScrollToTop />
      <RelatedTools serviceSlug="vo2-max" />
      </main>
      <Footer />
    </div>
  );
};

export default VO2Max;
