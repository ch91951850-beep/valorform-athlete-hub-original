import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check } from "lucide-react";
import { TeamTrainingRequestForm } from "@/components/TeamTrainingRequestForm";
import { useState } from "react";
import { PlanDetailsDialog, getPlanFeatures } from "@/components/PlanDetailsDialog";
import { useTranslation } from "react-i18next";
import { useCurrencyFormat } from "@/hooks/useCurrencyFormat";
import { Skeleton } from "@/components/ui/skeleton";
import { SEO } from "@/components/SEO";

interface PlanDetails {
  id: string;
  name: string;
  price: string;
  duration: string;
  category: 'fitness' | 'elite' | 'football' | 'team' | 'service';
  packType: string;
  features: string[];
}

const ViewPlans = () => {
  const [teamFormOpen, setTeamFormOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<PlanDetails | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const { t } = useTranslation();
  const { formatPrice, isLoading } = useCurrencyFormat();

  // Helper to get translated duration
  const getDuration = (durationKey: string) => t(`viewPlans.duration.${durationKey}`);

  const openPlanDetails = (plan: Omit<PlanDetails, 'features'>) => {
    const features = getPlanFeatures(plan.category, plan.packType, t);
    setSelectedPlan({ ...plan, features });
    setDialogOpen(true);
  };

  // Periodized Fitness Enthusiast / Elite / Premium Elite plans hidden — available upon request only.

  // Football session packs — EUR
  const footballSoloPacks = [
    { sessions: "1 Session", price: 65 },
    { sessions: "5 Sessions", price: 299 },
    { sessions: "10 Sessions", price: 569, popular: true },
    { sessions: "20 Sessions", price: 1049 },
  ];

  const footballDualPacks = [
    { sessions: "1 Session", price: 95 },
    { sessions: "5 Sessions", price: 449 },
    { sessions: "10 Sessions", price: 849, popular: true },
    { sessions: "20 Sessions", price: 1599 },
  ];

  const footballTrioPacks = [
    { sessions: "1 Session", price: 120 },
    { sessions: "5 Sessions", price: 569 },
    { sessions: "10 Sessions", price: 1079, popular: true },
    { sessions: "20 Sessions", price: 1999 },
  ];

  const footballStrikerPacks = [
    { sessions: "1 Session", price: 85 },
    { sessions: "5 Sessions", price: 399 },
    { sessions: "10 Sessions", price: 749, popular: true },
    { sessions: "20 Sessions", price: 1399 },
  ];

  // Athletic Training packs — EUR
  const athleticSoloPacks = [
    { sessions: "1 Session", price: 95 },
    { sessions: "5 Pack", price: 449 },
    { sessions: "10 Pack", price: 849, popular: true },
    { sessions: "20 Pack", price: 1599 },
  ];
  const athleticDualPacks = [
    { sessions: "1 Session", price: 145 },
    { sessions: "5 Pack", price: 689 },
    { sessions: "10 Pack", price: 1299, popular: true },
    { sessions: "20 Pack", price: 2399 },
  ];
  const athleticTrioPacks = [
    { sessions: "1 Session", price: 180 },
    { sessions: "5 Pack", price: 849 },
    { sessions: "10 Pack", price: 1599, popular: true },
    { sessions: "20 Pack", price: 2999 },
  ];

  return (
    <div className="min-h-screen bg-background">
      <SEO
        title="View All Plans & Pricing — Athletic, Football, Fitness, Elite | Valorform"
        description="Compare Valorform training plans: Athletic, Football, Fitness Enthusiast and Elite Athlete packs from 1 to 20 sessions, with live EUR/GBP/USD/PLN prices."
        path="/view-plans"
        ogType="product"
      />
      <Navigation />
      
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-7xl">
          <h1 className="text-5xl md:text-6xl font-bold text-center mb-4 text-foreground">
            {t("viewPlans.title")}
          </h1>
          <p className="text-center text-muted-foreground text-lg mb-4">
            {t("viewPlans.subtitle")}
          </p>
          <p className="text-center text-foreground/90 text-base md:text-lg mb-16 max-w-3xl mx-auto">
            Choose the coaching option that best aligns with your goals and desired level of support. Football and Athletic Training take place in Munich, with in-person and online options for fitness enthusiasts and elite athletes.
          </p>

          {/* Fitness Enthusiast / Elite / Premium Elite — periodized plans hidden per request.
              Available upon request via the unified contact form. */}
          <div className="mb-20">
            <Card className="bg-card border-primary border-2 max-w-3xl mx-auto">
              <CardContent className="p-8 text-center">
                <h2 className="text-3xl md:text-4xl font-bold text-primary mb-3">
                  {t("viewPlans.fitnessEnthusiast")} · {t("viewPlans.eliteAthletes")} · {t("viewPlans.premiumElite")}
                </h2>
                <p className="text-muted-foreground mb-6">
                  {t("viewPlans.uponRequest", "Available upon request")}
                </p>
                <a href="/#contact">
                  <Button size="lg" className="shadow-accent-glow">
                    {t("viewPlans.requestQuote", "Request a quote")}
                  </Button>
                </a>
              </CardContent>
            </Card>
          </div>

          {/* Assessments & Testing */}
          <div className="mb-20">
            <div className="text-center mb-8">
              <h2 className="text-4xl font-bold text-primary mb-2">Assessments & Testing</h2>
              <p className="text-muted-foreground">Individual assessments and lab-grade performance tests.</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
              {[
                { name: "Body Composition Analysis", price: 35, id: "assess-body-comp" },
                { name: "Performance Assessment", price: 69, id: "assess-evaluation" },
                { name: "Fat Analysis + Report", price: 49, id: "assess-fat-analysis" },
                { name: "Full Athletic Evaluation (60 min)", price: 69, id: "assess-full-eval" },
                { name: "Lactate + VO₂ Max Test", price: 229, id: "assess-lactate-vo2", popular: true },
                { name: "Lactate Test", price: 129, id: "assess-lactate" },
                { name: "Performance Diagnostic", price: 49, id: "assess-perf-diag" },
              ].sort((a, b) => a.name.localeCompare(b.name)).map((item) => (
                <Card key={item.id} className={`bg-card border-border ${item.popular ? 'border-primary border-2' : ''} relative overflow-hidden`}>
                  {item.popular && (
                    <Badge className="absolute top-4 right-4 bg-primary text-primary-foreground">
                      {t("viewPlans.mostPopular")}
                    </Badge>
                  )}
                  <CardContent className="p-6 flex flex-col h-full">
                    <p className="text-base font-semibold text-foreground text-center mb-2 min-h-[3rem]">{item.name}</p>
                    <p className="text-3xl font-bold text-primary text-center mb-4">
                      {isLoading ? <Skeleton className="h-9 w-20 mx-auto" /> : formatPrice(item.price)}
                    </p>
                    <Button
                      className="w-full shadow-accent-glow mt-auto"
                      variant="outline"
                      onClick={() => openPlanDetails({
                        id: item.id,
                        name: item.name,
                        price: formatPrice(item.price),
                        duration: "One-time",
                        category: 'service',
                        packType: item.name,
                      })}
                    >
                      {t("viewPlans.viewDetails")}
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>


          {/* Football Training Plans */}
          <div className="mb-20">
            <div className="text-center mb-8">
              <h2 className="text-4xl font-bold text-primary mb-2">{t("viewPlans.footballTraining")}</h2>
              <p className="text-muted-foreground">{t("viewPlans.footballSubtitle")}</p>
            </div>

            {/* Solo Athlete Pack */}
            <div className="mb-8">
              <h3 className="text-xl font-bold text-center mb-4 text-foreground">{t("viewPlans.soloAthlete")}</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto">
                {footballSoloPacks.map((pack) => (
                  <Card key={pack.sessions} className={`bg-card border-border ${pack.popular ? 'border-primary border-2' : ''} relative overflow-hidden`}>
                    {pack.popular && (
                      <Badge className="absolute top-4 right-4 bg-primary text-primary-foreground">
                        {t("viewPlans.mostPopular")}
                      </Badge>
                    )}
                    <CardContent className="p-6">
                      <p className="text-sm text-muted-foreground mb-2 text-center">{pack.sessions}</p>
                      <p className="text-3xl font-bold text-primary text-center mb-4">
                        {isLoading ? <Skeleton className="h-9 w-20 mx-auto" /> : formatPrice(pack.price)}
                      </p>
                      <Button 
                        className="w-full shadow-accent-glow"
                        variant="outline"
                        onClick={() => openPlanDetails({
                          id: `football-solo-${pack.sessions}`,
                          name: `Football Solo - ${pack.sessions}`,
                          price: formatPrice(pack.price),
                          duration: pack.sessions,
                          category: 'football',
                          packType: 'Solo Athlete Pack',
                        })}
                      >
                        {t("viewPlans.viewDetails")}
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            {/* Dual Force Pack */}
            <div className="mb-8">
              <h3 className="text-xl font-bold text-center mb-4 text-foreground">{t("viewPlans.dualAthlete")}</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto">
                {footballDualPacks.map((pack) => (
                  <Card key={pack.sessions} className={`bg-card border-border ${pack.popular ? 'border-primary border-2' : ''} relative overflow-hidden`}>
                    {pack.popular && (
                      <Badge className="absolute top-4 right-4 bg-primary text-primary-foreground">
                        {t("viewPlans.mostPopular")}
                      </Badge>
                    )}
                    <CardContent className="p-6">
                      <p className="text-sm text-muted-foreground mb-2 text-center">{pack.sessions}</p>
                      <p className="text-3xl font-bold text-primary text-center mb-4">
                        {isLoading ? <Skeleton className="h-9 w-20 mx-auto" /> : formatPrice(pack.price)}
                      </p>
                      <Button 
                        className="w-full shadow-accent-glow"
                        variant="outline"
                        onClick={() => openPlanDetails({
                          id: `football-dual-${pack.sessions}`,
                          name: `Football Dual Force - ${pack.sessions}`,
                          price: formatPrice(pack.price),
                          duration: pack.sessions,
                          category: 'football',
                          packType: 'Dual Force Pack (2 athletes)',
                        })}
                      >
                        {t("viewPlans.viewDetails")}
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            {/* Elite Trio Pack */}
            <div className="mb-8">
              <h3 className="text-xl font-bold text-center mb-4 text-foreground">{t("viewPlans.trioGroup")}</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto">
                {footballTrioPacks.map((pack) => (
                  <Card key={pack.sessions} className={`bg-card border-border ${pack.popular ? 'border-primary border-2' : ''} relative overflow-hidden`}>
                    {pack.popular && (
                      <Badge className="absolute top-4 right-4 bg-primary text-primary-foreground">
                        {t("viewPlans.mostPopular")}
                      </Badge>
                    )}
                    <CardContent className="p-6">
                      <p className="text-sm text-muted-foreground mb-2 text-center">{pack.sessions}</p>
                      <p className="text-3xl font-bold text-primary text-center mb-4">
                        {isLoading ? <Skeleton className="h-9 w-20 mx-auto" /> : formatPrice(pack.price)}
                      </p>
                      <Button 
                        className="w-full shadow-accent-glow"
                        variant="outline"
                        onClick={() => openPlanDetails({
                          id: `football-trio-${pack.sessions}`,
                          name: `Football Elite Trio - ${pack.sessions}`,
                          price: formatPrice(pack.price),
                          duration: pack.sessions,
                          category: 'football',
                          packType: 'Elite Trio Pack (3 athletes)',
                        })}
                      >
                        {t("viewPlans.viewDetails")}
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            {/* Striker Special Pack */}
            <div className="mb-8">
              <h3 className="text-xl font-bold text-center mb-4 text-foreground">{t("viewPlans.strikerPro")}</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto">
                {footballStrikerPacks.map((pack) => (
                  <Card key={pack.sessions} className={`bg-card border-border ${pack.popular ? 'border-primary border-2' : ''} relative overflow-hidden`}>
                    {pack.popular && (
                      <Badge className="absolute top-4 right-4 bg-primary text-primary-foreground">
                        {t("viewPlans.mostPopular")}
                      </Badge>
                    )}
                    <CardContent className="p-6">
                      <p className="text-sm text-muted-foreground mb-2 text-center">{pack.sessions}</p>
                      <p className="text-3xl font-bold text-primary text-center mb-4">
                        {isLoading ? <Skeleton className="h-9 w-20 mx-auto" /> : formatPrice(pack.price)}
                      </p>
                      <Button 
                        className="w-full shadow-accent-glow"
                        variant="outline"
                        onClick={() => openPlanDetails({
                          id: `football-striker-${pack.sessions}`,
                          name: `Football Striker Special - ${pack.sessions}`,
                          price: formatPrice(pack.price),
                          duration: pack.sessions,
                          category: 'football',
                          packType: 'Striker Special Pack',
                        })}
                      >
                        {t("viewPlans.viewDetails")}
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            {/* Striker Mastery System & Elite No. 9 Blueprint hidden per request — monthly football plans not offered */}
          </div>

          {/* Athletic Training Plans */}
          <div className="mb-20">
            <div className="text-center mb-8">
              <h2 className="text-4xl font-bold text-primary mb-2">Athletic Training</h2>
              <p className="text-muted-foreground">Sport-agnostic athletic performance training — speed, power, agility, conditioning.</p>
            </div>

            {([
              { title: "Solo Athlete", packs: athleticSoloPacks, packType: "Solo Athlete Pack", prefix: "athletic-solo" },
              { title: "Dual Force (2 athletes)", packs: athleticDualPacks, packType: "Dual Force Pack (2 athletes)", prefix: "athletic-dual" },
              { title: "Elite Trio (3 athletes)", packs: athleticTrioPacks, packType: "Elite Trio Pack (3 athletes)", prefix: "athletic-trio" },
            ] as const).map((tier) => (
              <div key={tier.prefix} className="mb-8">
                <h3 className="text-xl font-bold text-center mb-4 text-foreground">{tier.title}</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto">
                  {tier.packs.map((pack) => (
                    <Card key={pack.sessions} className={`bg-card border-border ${('popular' in pack && pack.popular) ? 'border-primary border-2' : ''} relative overflow-hidden`}>
                      {'popular' in pack && pack.popular && (
                        <Badge className="absolute top-4 right-4 bg-primary text-primary-foreground">
                          {t("viewPlans.mostPopular")}
                        </Badge>
                      )}
                      <CardContent className="p-6">
                        <p className="text-sm text-muted-foreground mb-2 text-center">{pack.sessions}</p>
                        <p className="text-3xl font-bold text-primary text-center mb-4">
                          {isLoading ? <Skeleton className="h-9 w-20 mx-auto" /> : formatPrice(pack.price)}
                        </p>
                        <Button
                          className="w-full shadow-accent-glow"
                          variant="outline"
                          onClick={() => openPlanDetails({
                            id: `${tier.prefix}-${pack.sessions}`,
                            name: `Athletic Training ${tier.title} - ${pack.sessions}`,
                            price: formatPrice(pack.price),
                            duration: pack.sessions,
                            category: 'football',
                            packType: tier.packType,
                          })}
                        >
                          {t("viewPlans.viewDetails")}
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Team Training Plans */}
          <div className="mb-20">
            <div className="text-center mb-8">
              <h2 className="text-4xl font-bold text-primary mb-2">{t("viewPlans.teamTraining")}</h2>
              <p className="text-muted-foreground">{t("viewPlans.teamSubtitle")}</p>
            </div>
            
            <div className="max-w-2xl mx-auto">
              <Card className="bg-card border-primary border-2">
                <CardContent className="p-8 text-center">
                  <h3 className="text-3xl font-bold text-primary mb-4">{t("viewPlans.uponRequest")}</h3>
                  <p className="text-muted-foreground mb-6">
                    {t("viewPlans.customPackages")}
                  </p>
                  <Button 
                    onClick={() => setTeamFormOpen(true)} 
                    size="lg"
                    className="shadow-accent-glow"
                  >
                    {t("viewPlans.requestQuote")}
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>

          <TeamTrainingRequestForm open={teamFormOpen} onOpenChange={setTeamFormOpen} />
          <PlanDetailsDialog open={dialogOpen} onOpenChange={setDialogOpen} plan={selectedPlan} />

          {/* Comparison Table & What's Included hidden — periodized Fitness/Elite/Premium plans no longer offered */}
        </div>
      </div>

      <ScrollToTop />
      <Footer />
    </div>
  );
};

export default ViewPlans;