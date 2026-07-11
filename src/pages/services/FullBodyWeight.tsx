import { ServicePageSEO, ServiceAvailabilityBadges } from "@/components/ServicePageSEO";
import { ServiceIncludes } from "@/components/ServiceIncludes";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Target, TrendingUp, BarChart3, Weight } from "lucide-react";
import bodyWeightImage from "@/assets/services/body-weight.jpg";
import { Link } from "react-router-dom";
import { useCart } from "@/contexts/CartContext";
import { useToast } from "@/hooks/use-toast";
import { useTranslation } from "react-i18next";
import { useCurrencyFormat } from "@/hooks/useCurrencyFormat";
import { Helmet } from "react-helmet-async";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { FullBodyWeightPillars } from "@/components/FullBodyWeightPillars";

const fullBodyWeightFaqs = [
  {
    q: "What is a full body weight assessment?",
    a: "A full body weight assessment measures total body weight plus body composition — fat mass, lean mass, hydration and metabolic baseline — so you know exactly what the number on the scale really means.",
  },
  {
    q: "How accurate is your body weight test?",
    a: "We use medical-grade calibrated scales and bioelectrical impedance cross-checked with circumference data. Results are repeatable within ±0.1 kg for weight and within ±2% for body-fat estimates compared with DEXA.",
  },
  {
    q: "What is a healthy body weight range?",
    a: "Healthy ranges depend on height, age, sex, muscle mass and sport. For adults, BMI 18.5–24.9 is a general guide, but athletes often sit higher because of extra lean mass. We interpret your numbers in context, not in isolation.",
  },
  {
    q: "How often should I retest my body weight?",
    a: "For general tracking, every 4–6 weeks is ideal. During a targeted fat-loss or muscle-gain phase, every 2–4 weeks gives meaningful trend data without over-reacting to normal daily fluctuations.",
  },
  {
    q: "Should I prepare before a body weight test?",
    a: "Yes. Avoid heavy meals, alcohol and intense exercise for 12–24 hours beforehand, use the bathroom, and test at the same time of day each visit. Consistent preparation makes trend comparisons reliable.",
  },
];

const FullBodyWeight = () => {
  const { t } = useTranslation();
  const { addItem } = useCart();
  const { toast } = useToast();
  const { formatPrice } = useCurrencyFormat();

  const handleAddToCart = () => {
    addItem({
      id: "body-weight-test-single",
      name: t("services.fullBodyWeight"),
      price: "€35",
      duration: "Single Session",
      category: "service",
      quantity: 1,
      priceId: "price_1TgVFWCG0ladOQmHOQDS82wQ",
    });
    toast({
      title: t("common.addedToCart"),
      description: `${t("services.fullBodyWeight")} ${t("common.hasBeenAdded")}`,
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <ServicePageSEO slug="full-body-weight" />
      <Navigation />
      
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <div className="flex items-center gap-4 mb-6">
            <Weight className="h-12 w-12 text-primary" />
            <h1 className="text-5xl md:text-6xl font-bold text-foreground">
              {t("services.fullBodyWeight")}
            </h1>
          </div>
          <ServiceAvailabilityBadges slug="full-body-weight" className="mb-6" />
          
          <img 
            src={bodyWeightImage} 
            alt={t("services.fullBodyWeight")} 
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
                  {t("whatWeDo.fullBodyWeight.description")}
                </p>
              </div>
              
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <TrendingUp className="h-6 w-6 text-primary" />
                  <h2 className="text-2xl font-bold text-foreground">{t("servicePages.benefitsInSport")}</h2>
                </div>
                <p className="text-muted-foreground leading-relaxed">
                  {t("servicePages.fullBodyWeightBenefits")}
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
                  {t("servicePages.fullBodyWeightImpact")}
                </p>
              </div>
            </CardContent>
          </Card>

          <ServiceIncludes slug="full-body-weight" />

          <div className="my-8 -mx-4">
            <FullBodyWeightPillars />
          </div>

          <Card className="bg-card border-primary/50 border-2 mb-6">
            <CardContent className="p-8">
              <h2 className="text-2xl font-bold mb-6 text-foreground">{t("servicePages.pricing")}</h2>
              
              <div className="bg-background/50 rounded-lg p-6 mb-6">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="text-xl font-semibold text-foreground mb-1">{t("services.fullBodyWeight")}</h3>
                    <p className="text-muted-foreground">{t("whatWeDo.fullBodyWeight.description")}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-4xl font-bold text-primary">{formatPrice(35)}</p>
                    <p className="text-sm text-muted-foreground">{t("servicePages.perTest")}</p>
                  </div>
                </div>
              </div>
              
              <Button 
                className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                size="lg"
                onClick={handleAddToCart}
              >
                {t("servicePages.addToCart")}
              </Button>
            </CardContent>
          </Card>

          <Card className="bg-card/50 border-border">
            <CardContent className="p-6 text-center">
              <p className="text-muted-foreground">
                {t("servicePages.wantRegularTracking")}{" "}
                <Link to="/view-plans" className="text-primary hover:underline font-semibold">
                  {t("servicePages.viewOurPrograms")}
                </Link>
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="max-w-4xl mx-auto mt-10 px-4">
          <h2 className="text-3xl font-bold mb-4 text-foreground">
            Full Body Weight FAQ — Assessment, Accuracy &amp; Healthy Ranges
          </h2>
          <Accordion type="single" collapsible className="w-full mb-8">
            {fullBodyWeightFaqs.map((f, i) => (
              <AccordionItem key={i} value={`fbw-${i}`}>
                <AccordionTrigger className="text-left">{f.q}</AccordionTrigger>
                <AccordionContent className="text-muted-foreground">{f.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>

          <Helmet>
            <script type="application/ld+json">
              {JSON.stringify({
                "@context": "https://schema.org",
                "@type": "FAQPage",
                mainEntity: fullBodyWeightFaqs.map((f) => ({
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

export default FullBodyWeight;
