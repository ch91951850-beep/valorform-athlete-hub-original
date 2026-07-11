import { ServicePageSEO, ServiceAvailabilityBadges } from "@/components/ServicePageSEO";
import { ServiceIncludes } from "@/components/ServiceIncludes";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Target, TrendingUp, BarChart3, CircleDot, ShoppingCart } from "lucide-react";
import footballTrainingImage from "@/assets/services/football-training.jpg";
import { Link } from "react-router-dom";
import { Questionnaire } from "@/components/Questionnaire";
import { useState } from "react";
import { useCart } from "@/contexts/CartContext";
import { toast } from "sonner";
import { FOOTBALL_SESSION_PRICES, STRIPE_PRICES } from "@/lib/stripePrices";
import { useTranslation } from "react-i18next";
import { useCurrencyFormat } from "@/hooks/useCurrencyFormat";
import { ServiceFaq } from "@/components/ServiceFaq";
import { FootballTrainingPillars } from "@/components/FootballTrainingPillars";

const footballFaqs = [
  {
    q: "Who is Valorform's football individual coaching in Munich designed for?",
    a: "We coach amateur and semi-professional footballers of every age — from youth players building fundamentals to adult amateurs preparing for the Kreisliga or Bezirksliga season. Sessions run 1:1 (Solo), 1:2 (Dual), 1:3 (Trio) or as Striker-Pro packages depending on your focus and budget.",
  },
  {
    q: "What does a typical football individual coaching session include?",
    a: "Each 45-minute session combines technical work (ball control, passing, finishing), position-specific tactical drills, plus speed, agility and repeat-sprint conditioning. Every training block is periodised around your match schedule and rebuilt against retested physical benchmarks so progress is measurable, not guessed.",
  },
  {
    q: "How often should I train to actually improve as a footballer?",
    a: "For visible technical and athletic gains we recommend 1–2 individual sessions per week on top of your team training. That volume is enough to fix habits, build sport-specific speed and raise match fitness without overloading your legs before weekend games.",
  },
  {
    q: "Can football coaching help me get scouted or move up a league?",
    a: "Yes — many of our amateur players use targeted 1:1 blocks to sharpen a specific weakness (finishing, first touch, sprint speed) before trials. We film sessions, benchmark your metrics against league averages and build a highlight-ready skill profile you can show scouts.",
  },
  {
    q: "Do you combine football coaching with performance testing?",
    a: "Absolutely. Most players pair coaching with a VO2 max and lactate test so we can build their aerobic base for 90-minute matches, plus fat analysis to manage weight and power-to-mass ratio across the season. It turns training from generic to fully data-driven.",
  },
];

const FootballTraining = () => {
  const { t } = useTranslation();
  const [questionnaireOpen, setQuestionnaireOpen] = useState(false);
  const { addItem } = useCart();
  const { formatPrice } = useCurrencyFormat();

  const handleAddSessionToCart = (sessionType: string, price: string, priceKey: string) => {
    const priceId = FOOTBALL_SESSION_PRICES[priceKey];
    if (!priceId) {
      toast.error("Price not found");
      return;
    }
    
    addItem({
      id: `football-session-${priceKey}`,
      name: `Football ${sessionType}`,
      price,
      duration: "Single Session",
      category: "football",
      quantity: 1,
      priceId,
    });
    toast.success(`Football ${sessionType} added to cart!`);
  };

  const handleAddPlanToCart = (packType: string, duration: string, price: string) => {
    const priceId = STRIPE_PRICES.football[packType]?.[duration];
    if (!priceId) {
      toast.error("Price not found");
      return;
    }
    
    addItem({
      id: `football-${packType.toLowerCase()}-${duration.toLowerCase().replace(" ", "-")}`,
      name: `Football ${packType}`,
      price,
      duration,
      category: "football",
      quantity: 1,
      priceId,
    });
    toast.success(`Football ${packType} (${duration}) added to cart!`);
  };

  const sessionTypes = [
    { name: "Solo Athlete", gbp: 65, key: "solo-session" },
    { name: "Dual Force (2)", gbp: 95, key: "dual-force-session" },
    { name: "Elite Trio (3)", gbp: 120, key: "elite-trio-session" },
    { name: "Striker Special", gbp: 85, key: "striker-session" },
  ];

  return (
    <div className="min-h-screen bg-background">
      <ServicePageSEO slug="football-training" />
      <Navigation />
      <Questionnaire open={questionnaireOpen} onOpenChange={setQuestionnaireOpen} />
      
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <div className="flex items-center gap-4 mb-6">
            <CircleDot className="h-12 w-12 text-primary" />
            <h1 className="text-5xl md:text-6xl font-bold text-foreground">
              {t("services.footballTraining")}
            </h1>
          </div>
          <ServiceAvailabilityBadges slug="football-training" className="mb-6" />
          
          <img 
            src={footballTrainingImage} 
            alt="Football Training - Sport-specific sessions" 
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
                  {t("whatWeDo.footballTraining.description")}
                </p>
              </div>
              
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <TrendingUp className="h-6 w-6 text-primary" />
                  <h2 className="text-2xl font-bold text-foreground">{t("servicePages.benefitsInSport")}</h2>
                </div>
                <p className="text-muted-foreground leading-relaxed">
                  {t("whatWeDo.footballTraining.description")}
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
                  {t("whatWeDo.footballTraining.description")}
                </p>
              </div>
            </CardContent>
          </Card>

          <ServiceIncludes slug="football-training" />

          <div className="my-8 -mx-4">
            <FootballTrainingPillars />
          </div>

          {/* Football Training Programs - Session Packs */}
          <Card className="bg-card border-primary/50 border-2 mb-6">
            <CardContent className="p-8">
              <h2 className="text-2xl font-bold mb-4 text-foreground">Football Training Sessions</h2>
              <p className="text-muted-foreground mb-6">
                Personalized 1-on-1 football coaching tailored to your goals. Training focuses on what you want to improve, combined with my professional suggestions to maximize your development. Available as solo sessions or train with a partner/group for better value.
              </p>
              
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                {sessionTypes.map((session) => (
                  <div key={session.key} className="bg-background/50 rounded-lg p-4 text-center border border-border">
                    <h4 className="font-semibold text-foreground mb-1">{session.name}</h4>
                    <p className="text-xl font-bold text-primary mb-3">{formatPrice(session.gbp)}/session</p>
                    <Button 
                      size="sm" 
                      onClick={() => handleAddSessionToCart(`${session.name} Session`, `£${session.gbp}`, session.key)}
                      className="w-full"
                    >
                      <ShoppingCart className="h-4 w-4 mr-2" />
                      Add to Cart
                    </Button>
                  </div>
                ))}
              </div>
              
              <Button 
                asChild
                className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                size="lg"
              >
                <Link to="/categories/football-training">
                  View All Pricing & Packs
                </Link>
              </Button>
            </CardContent>
          </Card>

          {/* Periodized Monthly Plans hidden per request — football monthly plans not offered */}

          {/* CTA */}
          <Card className="bg-card/50 border-border">
            <CardContent className="p-6 text-center">
              <p className="text-muted-foreground">
                Need Team Training Plans?{" "}
                <Link to="/view-plans" className="text-primary hover:underline font-semibold">
                  View team options
                </Link>
              </p>
            </CardContent>
          </Card>

          {/* Bottom CTA */}
          <Card className="bg-card/50 border-border mt-6">
            <CardContent className="p-6 text-center">
              <p className="text-muted-foreground">
                Not sure which program is right for you?{" "}
                <button 
                  onClick={() => setQuestionnaireOpen(true)}
                  className="text-primary hover:underline font-semibold cursor-pointer bg-transparent border-none p-0"
                >
                  Take our questionnaire
                </button>
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      <ServiceFaq items={footballFaqs} idPrefix="football" />

      <ScrollToTop />
      <Footer />
    </div>
  );
};

export default FootballTraining;
