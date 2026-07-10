import { ServicePageSEO, ServiceAvailabilityBadges } from "@/components/ServicePageSEO";
import { ServiceIncludes } from "@/components/ServiceIncludes";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useCart } from "@/contexts/CartContext";
import { useToast } from "@/hooks/use-toast";
import { Activity, TrendingUp, Target, BarChart3 } from "lucide-react";
import vo2MaxImage from "@/assets/services/vo2-max.jpg";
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

const vo2Faqs = [
  {
    q: "How do you determine VO2 max?",
    a: "The gold-standard way to determine VO2 max is a graded exercise test on a treadmill or bike with a metabolic cart that samples breath-by-breath oxygen consumption until VO2 plateaus. That is exactly what our Munich VO2 max test measures.",
  },
  {
    q: "How do you calculate VO2 max from the Cooper test?",
    a: "The Cooper 12-minute run estimates VO2 max with the formula: VO2 max (ml/kg/min) = (distance in metres − 504.9) / 44.73. Example: 2 800 m in 12 minutes gives ≈ 51.3 ml/kg/min.",
  },
  {
    q: "What is a good VO2 max score by age?",
    a: "Untrained adults typically score 30–40 ml/kg/min (men) and 25–35 (women). Trained recreational athletes reach 45–55. Elite endurance athletes exceed 70 ml/kg/min.",
  },
  {
    q: "How long does a VO2 max test take?",
    a: "Plan for 45–60 minutes: 10 min briefing and warm-up, 8–15 min graded test, then debrief with your personalised training zones.",
  },
  {
    q: "Can I improve my VO2 max?",
    a: "Yes. A mix of long zone-2 sessions and short 3–5 min intervals at 90–95% HRmax typically raises VO2 max by 10–20% in 8–12 weeks for untrained individuals, and 3–8% for trained athletes.",
  },
];

const VO2Max = () => {
  const { t } = useTranslation();
  const { addItem } = useCart();
  const { toast } = useToast();
  const { formatPrice } = useCurrencyFormat();

  const handleAddToCart = () => {
    addItem({
      id: "vo2max-test-single",
      name: t("services.vo2Max"),
      price: "£100",
      duration: "Single Session",
      category: "service",
      quantity: 1,
      priceId: "price_1THgvtCG0ladOQmH439cQNmB",
    });
    toast({
      title: t("common.addedToCart"),
      description: `${t("services.vo2Max")} ${t("common.hasBeenAdded")}`,
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <ServicePageSEO slug="vo2-max" />
      <Navigation />
      
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <div className="flex items-center gap-4 mb-6">
            <Activity className="h-12 w-12 text-primary" />
            <h1 className="text-5xl md:text-6xl font-bold text-foreground">
              {t("services.vo2Max")}
            </h1>
          </div>
          <ServiceAvailabilityBadges slug="vo2-max" className="mb-6" />
          
          <img 
            src={vo2MaxImage} 
            alt={t("services.vo2Max")} 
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

          <ServiceIncludes slug="vo2-max" />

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
                    <p className="text-4xl font-bold text-primary">{formatPrice(149)}</p>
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
                    <p className="text-4xl font-bold text-primary">{formatPrice(229)}</p>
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

        <div className="max-w-4xl mx-auto mt-10">
          <h2 className="text-3xl font-bold mb-4 text-foreground">
            VO2 Max FAQ — Calculating &amp; Determining Max VO2 Levels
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
            New to VO₂ max?{" "}
            <a href="/guides/vo2-max" className="text-primary font-semibold underline">
              Read our full VO2 max guide — Cooper test, calculation &amp; how to improve max VO2 levels
            </a>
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

      <ScrollToTop />
      <Footer />
    </div>
  );
};

export default VO2Max;
