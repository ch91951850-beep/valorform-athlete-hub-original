import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPin, Wifi } from "lucide-react";
import { TeamTrainingRequestForm } from "@/components/TeamTrainingRequestForm";
import { useState } from "react";
import { PlanDetailsDialog, getPlanFeatures } from "@/components/PlanDetailsDialog";
import { ComingSoonButton } from "@/components/ComingSoonButton";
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

/** Small "Munich in-person" / "Online available" badge row. */
const AvailabilityBadges = ({ inPerson = true, online = false }: { inPerson?: boolean; online?: boolean }) => (
  <div className="flex flex-wrap justify-center gap-2 mb-4">
    {inPerson && (
      <Badge variant="secondary" className="gap-1">
        <MapPin className="h-3 w-3" /> Munich · In-person
      </Badge>
    )}
    {online && (
      <Badge variant="outline" className="gap-1">
        <Wifi className="h-3 w-3" /> Online available
      </Badge>
    )}
  </div>
);

const ViewPlans = () => {
  const [teamFormOpen, setTeamFormOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<PlanDetails | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const { t } = useTranslation();
  const { formatPrice, isLoading } = useCurrencyFormat();

  const openPlanDetails = (plan: Omit<PlanDetails, 'features'>) => {
    const features = getPlanFeatures(plan.category, plan.packType, t, plan.id);
    setSelectedPlan({ ...plan, features });
    setDialogOpen(true);
  };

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

  // Football "Who it's for" captions per tier
  const footballAudience: Record<string, string> = {
    Solo: "For 1 player — fully personalised coaching and fastest progress.",
    Dual: "For 2 players of similar age and skill — train with a partner and save.",
    Trio: "For 3 players — small-group intensity with maximum savings.",
    Striker: "For strikers/forwards — finishing, movement, and goal-scoring focus.",
  };
  const athleticAudience: Record<string, string> = {
    Solo: "For one athlete — 1:1 sport-agnostic athletic development.",
    Dual: "For 2 athletes training together — same age and similar level.",
    Trio: "For small groups of 3 — shared intensity, individual feedback.",
  };

  return (
    <div className="min-h-screen bg-background">
      <SEO
        title="All Plans & Pricing — Football & Athletic Individual Coaching | Valorform"
        description="Compare Valorform coaching plans: Football & Athletic Individual Coaching in Munich, plus Fitness Enthusiast and Elite Athlete packs with in-person and online options."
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
          <p className="text-center text-foreground/90 text-base md:text-lg mb-6 max-w-3xl mx-auto">
            Choose the coaching option that best fits your goals. Football and Athletic Individual Coaching take place in Munich (in-person). Fitness Enthusiast and Elite Athlete programmes are available in-person in Munich or fully online worldwide.
          </p>
          <div className="flex justify-center mb-16">
            <AvailabilityBadges inPerson online />
          </div>

          {/* Fitness Enthusiast / Elite / Premium Elite — upon request */}
          <div className="mb-20">
            <Card className="bg-card border-primary border-2 max-w-3xl mx-auto">
              <CardContent className="p-8 text-center">
                <h2 className="text-3xl md:text-4xl font-bold text-primary mb-3">
                  {t("viewPlans.fitnessEnthusiast")} · {t("viewPlans.eliteAthletes")} · {t("viewPlans.premiumElite")}
                </h2>
                <AvailabilityBadges inPerson online />
                <p className="text-sm text-muted-foreground mb-3">
                  Who it's for: fitness enthusiasts building sustainable habits and elite athletes targeting peak performance — flexible 1:1 coaching, online or in Munich.
                </p>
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
            <div className="text-center mb-4">
              <h2 className="text-4xl font-bold text-primary mb-2">Assessments & Testing</h2>
              <p className="text-muted-foreground">Individual assessments and lab-grade performance tests.</p>
            </div>
            <AvailabilityBadges inPerson />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
              {[
                { name: "Body Composition Analysis", price: 35, id: "assess-body-comp", audience: "Anyone wanting an accurate baseline of body composition." },
                { name: "Performance Assessment", price: 69, id: "assess-evaluation", audience: "First-time clients — sets training direction and goals." },
                { name: "Fat Analysis + Report", price: 49, id: "assess-fat-analysis", audience: "Clients tracking body-fat changes with a written report." },
                { name: "Full Athletic Evaluation (60 min)", price: 69, id: "assess-full-eval", audience: "Athletes wanting a complete movement + performance screen." },
                { name: "Lactate + VO₂ Max Test", price: 229, id: "assess-lactate-vo2", popular: true, comingSoon: true, audience: "Endurance athletes seeking lab-grade training zones." },
                { name: "Lactate Test", price: 129, id: "assess-lactate", comingSoon: true, audience: "Runners/cyclists who want a lactate-threshold profile." },
                { name: "Performance Diagnostic", price: 49, id: "assess-perf-diag", comingSoon: true, audience: "Athletes identifying limiting factors and next steps." },
              ].sort((a, b) => a.name.localeCompare(b.name)).map((item) => (
                <Card key={item.id} className={`bg-card border-border ${item.popular ? 'border-primary border-2' : ''} relative overflow-hidden`}>
                  {item.popular && !item.comingSoon && (
                    <Badge className="absolute top-4 right-4 bg-primary text-primary-foreground">
                      {t("viewPlans.mostPopular")}
                    </Badge>
                  )}
                  <CardContent className="p-6 flex flex-col h-full">
                    <p className="text-base font-semibold text-foreground text-center mb-2 min-h-[3rem]">{item.name}</p>
                    <p className="text-3xl font-bold text-primary text-center mb-2">
                      {isLoading ? <Skeleton className="h-9 w-20 mx-auto" /> : formatPrice(item.price)}
                    </p>
                    <p className="text-xs text-muted-foreground text-center mb-4 min-h-[2.5rem]">
                      {item.audience}
                    </p>
                    {item.comingSoon ? (
                      <ComingSoonButton className="mt-auto" size="default" />
                    ) : (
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
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Football Individual Coaching */}
          <div className="mb-20">
            <div className="text-center mb-4">
              <h2 className="text-4xl font-bold text-primary mb-2">Football Individual Coaching</h2>
              <p className="text-muted-foreground">{t("viewPlans.footballSubtitle")}</p>
            </div>
            <AvailabilityBadges inPerson />

            {([
              { key: "Solo", title: t("viewPlans.soloAthlete"), packs: footballSoloPacks, packType: "Solo Athlete Pack", prefix: "football-solo" },
              { key: "Dual", title: t("viewPlans.dualAthlete"), packs: footballDualPacks, packType: "Dual Force Pack (2 athletes)", prefix: "football-dual" },
              { key: "Trio", title: t("viewPlans.trioGroup"), packs: footballTrioPacks, packType: "Elite Trio Pack (3 athletes)", prefix: "football-trio" },
              { key: "Striker", title: t("viewPlans.strikerPro"), packs: footballStrikerPacks, packType: "Striker Special Pack", prefix: "football-striker" },
            ] as const).map((tier) => (
              <div key={tier.prefix} className="mb-8">
                <h3 className="text-xl font-bold text-center mb-1 text-foreground">{tier.title}</h3>
                <p className="text-sm text-muted-foreground text-center mb-4 max-w-2xl mx-auto">{footballAudience[tier.key]}</p>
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
                        <p className="text-3xl font-bold text-primary text-center mb-2">
                          {isLoading ? <Skeleton className="h-9 w-20 mx-auto" /> : formatPrice(pack.price)}
                        </p>
                        <p className="text-[11px] text-muted-foreground text-center mb-4 leading-snug">
                          {footballAudience[tier.key]}
                        </p>
                        <Button
                          className="w-full shadow-accent-glow"
                          variant="outline"
                          onClick={() => openPlanDetails({
                            id: `${tier.prefix}-${pack.sessions}`,
                            name: `Football ${tier.title} - ${pack.sessions}`,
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

          {/* Athletic Individual Coaching */}
          <div className="mb-20">
            <div className="text-center mb-4">
              <h2 className="text-4xl font-bold text-primary mb-2">Athletic Individual Coaching</h2>
              <p className="text-muted-foreground">Sport-agnostic athletic performance — speed, power, agility, conditioning.</p>
            </div>
            <AvailabilityBadges inPerson />

            {([
              { key: "Solo", title: "Solo Athlete", packs: athleticSoloPacks, packType: "Solo Athlete Pack", prefix: "athletic-solo" },
              { key: "Dual", title: "Dual Force (2 athletes)", packs: athleticDualPacks, packType: "Dual Force Pack (2 athletes)", prefix: "athletic-dual" },
              { key: "Trio", title: "Elite Trio (3 athletes)", packs: athleticTrioPacks, packType: "Elite Trio Pack (3 athletes)", prefix: "athletic-trio" },
            ] as const).map((tier) => (
              <div key={tier.prefix} className="mb-8">
                <h3 className="text-xl font-bold text-center mb-1 text-foreground">{tier.title}</h3>
                <p className="text-sm text-muted-foreground text-center mb-4 max-w-2xl mx-auto">{athleticAudience[tier.key]}</p>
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
                        <p className="text-3xl font-bold text-primary text-center mb-2">
                          {isLoading ? <Skeleton className="h-9 w-20 mx-auto" /> : formatPrice(pack.price)}
                        </p>
                        <p className="text-[11px] text-muted-foreground text-center mb-4 leading-snug">
                          {athleticAudience[tier.key]}
                        </p>
                        <Button
                          className="w-full shadow-accent-glow"
                          variant="outline"
                          onClick={() => openPlanDetails({
                            id: `${tier.prefix}-${pack.sessions}`,
                            name: `Athletic Individual Coaching ${tier.title} - ${pack.sessions}`,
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

          {/* Team Training */}
          <div className="mb-20">
            <div className="text-center mb-4">
              <h2 className="text-4xl font-bold text-primary mb-2">{t("viewPlans.teamTraining")}</h2>
              <p className="text-muted-foreground">{t("viewPlans.teamSubtitle")}</p>
            </div>
            <AvailabilityBadges inPerson online />

            <div className="max-w-2xl mx-auto">
              <Card className="bg-card border-primary border-2">
                <CardContent className="p-8 text-center">
                  <h3 className="text-3xl font-bold text-primary mb-2">{t("viewPlans.uponRequest")}</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Who it's for: clubs, academies, and organisations needing custom team performance programmes.
                  </p>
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
        </div>
      </div>

      <ScrollToTop />
      <Footer />
    </div>
  );
};

export default ViewPlans;
