import { ServicePageSEO, ServiceAvailabilityBadges } from "@/components/ServicePageSEO";
import { ServiceIncludes } from "@/components/ServiceIncludes";
import { FatAnalysisPillars } from "@/components/FatAnalysisPillars";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Target, TrendingUp, BarChart3, Scale, ShoppingCart } from "lucide-react";
import fatAnalysisImage from "@/assets/services/fat-analysis.jpg";
import { Link } from "react-router-dom";
import { useCart } from "@/contexts/CartContext";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import { Helmet } from "react-helmet-async";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const fatFaqs = [
  {
    q: "How is body fat percentage measured accurately?",
    a: "The most accurate field methods combine multi-site skinfold calipers with bioelectrical impedance analysis (BIA) and circumference measurements. In our Munich body fat analysis we cross-reference all three, then apply population-specific equations (Jackson-Pollock 7-site for athletes) to deliver a result within ±2% of DEXA gold-standard readings.",
  },
  {
    q: "What is a healthy body fat percentage for men and women?",
    a: "For men, essential fat sits at 2–5%, athletes 6–13%, fitness range 14–17%, and average 18–24%. For women, essential fat is 10–13%, athletes 14–20%, fitness 21–24%, and average 25–31%. Endurance and physique athletes often target the lower end of the athlete range during competition phases.",
  },
  {
    q: "How often should I retest my body composition?",
    a: "For active clients pursuing fat loss or lean-mass gain, retest every 4–6 weeks. This interval is long enough to show measurable change but short enough to course-correct nutrition and training before plateaus set in. Always measure at the same time of day, in the same hydration state, for reliable trend data.",
  },
];
import { useCurrencyFormat } from "@/hooks/useCurrencyFormat";

const FatAnalysis = () => {
  const { t } = useTranslation();
  const { addItem } = useCart();
  const { formatPrice } = useCurrencyFormat();

  const handleAddToCart = () => {
    addItem({
      id: "fat-analysis",
      name: t("services.fatAnalysis"),
      price: "€49",
      duration: "Single Session",
      category: "service",
      quantity: 1,
      priceId: "price_1TgVFGCG0ladOQmH6uCBRPTZ",
    });
    toast.success(t("common.addedToCart"));
  };

  return (
    <div className="min-h-screen bg-background">
      <ServicePageSEO slug="fat-analysis" />
      <Navigation />
      
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <div className="flex items-center gap-4 mb-6">
            <Scale className="h-12 w-12 text-primary" />
            <h1 className="text-5xl md:text-6xl font-bold text-foreground">
              {t("services.fatAnalysis")}
            </h1>
          </div>
          <ServiceAvailabilityBadges slug="fat-analysis" className="mb-6" />
          
          <img 
            src={fatAnalysisImage} 
            alt={t("services.fatAnalysis")} 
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
                  {t("whatWeDo.fatAnalysis.description")}
                </p>
              </div>
              
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <TrendingUp className="h-6 w-6 text-primary" />
                  <h2 className="text-2xl font-bold text-foreground">{t("servicePages.benefitsInSport")}</h2>
                </div>
                <p className="text-muted-foreground leading-relaxed">
                  {t("servicePages.fatBenefits")}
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
                  {t("servicePages.fatImpact")}
                </p>
              </div>
            </CardContent>
          </Card>

          <ServiceIncludes slug="fat-analysis" />

          <div className="my-8 -mx-4">
            <FatAnalysisPillars />
          </div>



          <Card className="bg-card border-primary/50 border-2 mb-6">
            <CardContent className="p-8">
              <h2 className="text-2xl font-bold mb-6 text-foreground">{t("servicePages.pricing")}</h2>
              
              <div className="bg-background/50 rounded-lg p-6 mb-6">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="text-xl font-semibold text-foreground mb-1">{t("services.fatAnalysis")}</h3>
                    <p className="text-muted-foreground">{t("whatWeDo.fatAnalysis.description")}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-4xl font-bold text-primary">{formatPrice(49)}</p>
                    <p className="text-sm text-muted-foreground">{t("viewPlans.perAnalysis")}</p>
                  </div>
                </div>
              </div>
              
              <Button 
                className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                size="lg"
                onClick={handleAddToCart}
              >
                <ShoppingCart className="mr-2 h-5 w-5" />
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
            Body Fat Analysis FAQ — Measurement, Ranges &amp; Tracking
          </h2>
          <Accordion type="single" collapsible className="w-full mb-8">
            {fatFaqs.map((f, i) => (
              <AccordionItem key={i} value={`fat-${i}`}>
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
                mainEntity: fatFaqs.map((f) => ({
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

export default FatAnalysis;
