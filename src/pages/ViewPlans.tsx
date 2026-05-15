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

  // Prices stored in GBP (base currency) — 1-month tier hidden per request
  const fitnessPlans = [
    { durationKey: "3months", pack1: 175, pack2: 295, pack3: 370, popular: true },
    { durationKey: "6months", pack1: 320, pack2: 545, pack3: 680 },
    { durationKey: "12months", pack1: 620, pack2: 1050, pack3: 1200 },
  ];

  const eliteTrainingPlans = [
    { durationKey: "3months", pack1: 405, pack2: 675, pack3: 945, popular: true },
    { durationKey: "6months", pack1: 765, pack2: 1275, pack3: 1785 },
    { durationKey: "12months", pack1: 1440, pack2: 2400, pack3: 3360 },
  ];

  const premiumElitePlans = [
    { durationKey: "3months", pack1: 702, pack2: 1215, pack3: 1755, popular: true },
    { durationKey: "6months", pack1: 1326, pack2: 2295, pack3: 3315 },
    { durationKey: "12months", pack1: 2496, pack2: 4320, pack3: 6240 },
  ];

  const footballSoloPacks = [
    { sessions: "1 Session", price: 52 },
    { sessions: "5 Sessions", price: 245 },
    { sessions: "10 Sessions", price: 470, popular: true },
    { sessions: "20 Sessions", price: 880 },
  ];

  const footballDualPacks = [
    { sessions: "1 Session", price: 78 },
    { sessions: "5 Sessions", price: 365 },
    { sessions: "10 Sessions", price: 700, popular: true },
    { sessions: "20 Sessions", price: 1320 },
  ];

  const footballTrioPacks = [
    { sessions: "1 Session", price: 99 },
    { sessions: "5 Sessions", price: 465 },
    { sessions: "10 Sessions", price: 890, popular: true },
    { sessions: "20 Sessions", price: 1680 },
  ];

  const footballStrikerPacks = [
    { sessions: "1 Session", price: 70 },
    { sessions: "5 Sessions", price: 335 },
    { sessions: "10 Sessions", price: 625, popular: true },
    { sessions: "20 Sessions", price: 1175 },
  ];

  // Athletic Training packs (3 tiers, base £70 / session)
  const athleticSoloPacks = [
    { sessions: "1 Session", price: 70 },
    { sessions: "5 Sessions", price: 335 },
    { sessions: "10 Sessions", price: 625, popular: true },
    { sessions: "20 Sessions", price: 1175 },
  ];
  const athleticDualPacks = [
    { sessions: "1 Session", price: 105 },
    { sessions: "5 Sessions", price: 495 },
    { sessions: "10 Sessions", price: 940, popular: true },
    { sessions: "20 Sessions", price: 1760 },
  ];
  const athleticTrioPacks = [
    { sessions: "1 Session", price: 132 },
    { sessions: "5 Sessions", price: 620 },
    { sessions: "10 Sessions", price: 1180, popular: true },
    { sessions: "20 Sessions", price: 2235 },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-7xl">
          <h1 className="text-5xl md:text-6xl font-bold text-center mb-4 text-foreground">
            {t("viewPlans.title")}
          </h1>
          <p className="text-center text-muted-foreground text-lg mb-16">
            {t("viewPlans.subtitle")}
          </p>

          {/* Fitness Enthusiast Plans */}
          <div className="mb-20">
            <div className="text-center mb-8">
              <h2 className="text-4xl font-bold text-primary mb-2">{t("viewPlans.fitnessEnthusiast")}</h2>
              <p className="text-muted-foreground">{t("viewPlans.fitnessSubtitle")}</p>
            </div>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
              {fitnessPlans.map((plan) => (
                <Card key={plan.durationKey} className={`bg-card border-border ${plan.popular ? 'border-primary border-2' : ''} relative overflow-hidden`}>
                  {plan.popular && (
                    <Badge className="absolute top-4 right-4 bg-primary text-primary-foreground">
                      {t("viewPlans.mostPopular")}
                    </Badge>
                  )}
                  <CardHeader>
                    <CardTitle className="text-xl text-foreground">{getDuration(plan.durationKey)}</CardTitle>
                  </CardHeader>
                  <CardContent>
                     <div className="grid grid-cols-3 gap-4">
                       <div className="text-center">
                         <p className="text-sm text-muted-foreground mb-2">1 {t("viewPlans.pack")}</p>
                         <p className="text-2xl font-bold text-foreground">
                           {isLoading ? <Skeleton className="h-8 w-16 mx-auto" /> : formatPrice(plan.pack1)}
                         </p>
                       </div>
                       <div className="text-center">
                         <p className="text-sm text-muted-foreground mb-2">2 {t("viewPlans.packs")}</p>
                         <p className="text-2xl font-bold text-foreground">
                           {isLoading ? <Skeleton className="h-8 w-16 mx-auto" /> : formatPrice(plan.pack2)}
                         </p>
                       </div>
                       <div className="text-center">
                         <p className="text-sm text-muted-foreground mb-2">3 {t("viewPlans.packs")}</p>
                         <p className="text-2xl font-bold text-primary">
                           {isLoading ? <Skeleton className="h-8 w-16 mx-auto" /> : formatPrice(plan.pack3)}
                         </p>
                       </div>
                     </div>
                    <Button 
                      className="w-full mt-6 shadow-accent-glow"
                      variant="outline"
                      onClick={() => openPlanDetails({
                        id: `fitness-${plan.durationKey}-1pack`,
                        name: `Fitness Enthusiast - ${getDuration(plan.durationKey)}`,
                        price: formatPrice(plan.pack1),
                        duration: getDuration(plan.durationKey),
                        category: 'fitness',
                        packType: '1 Pack',
                      })}
                    >
                      {t("viewPlans.viewDetails")} (1 {t("viewPlans.pack")})
                    </Button>
                    <Button 
                      className="w-full mt-2 shadow-accent-glow"
                      variant="outline"
                      onClick={() => openPlanDetails({
                        id: `fitness-${plan.durationKey}-2pack`,
                        name: `Fitness Enthusiast - ${getDuration(plan.durationKey)}`,
                        price: formatPrice(plan.pack2),
                        duration: getDuration(plan.durationKey),
                        category: 'fitness',
                        packType: '2 Packs',
                      })}
                    >
                      {t("viewPlans.viewDetails")} (2 {t("viewPlans.packs")})
                    </Button>
                    <Button 
                      className="w-full mt-2 shadow-accent-glow"
                      variant="outline"
                      onClick={() => openPlanDetails({
                        id: `fitness-${plan.durationKey}-3pack`,
                        name: `Fitness Enthusiast - ${getDuration(plan.durationKey)}`,
                        price: formatPrice(plan.pack3),
                        duration: getDuration(plan.durationKey),
                        category: 'fitness',
                        packType: '3 Packs',
                      })}
                    >
                      {t("viewPlans.viewDetails")} (3 {t("viewPlans.packs")})
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Elite Athletes Plans */}
          <div className="mb-20">
            <div className="text-center mb-8">
              <h2 className="text-4xl font-bold text-primary mb-2">{t("viewPlans.eliteAthletes")}</h2>
              <p className="text-muted-foreground">{t("viewPlans.eliteSubtitle")}</p>
            </div>

            {/* Elite Training Plans (1 session/week) */}
            <div className="mb-12">
              <h3 className="text-2xl font-bold text-center mb-6 text-foreground">{t("viewPlans.eliteTraining")}</h3>
              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
                {eliteTrainingPlans.map((plan) => (
                  <Card key={plan.durationKey} className={`bg-card border-border ${plan.popular ? 'border-primary border-2' : ''} relative overflow-hidden`}>
                    {plan.popular && (
                      <Badge className="absolute top-4 right-4 bg-primary text-primary-foreground">
                        {t("viewPlans.mostPopular")}
                      </Badge>
                    )}
                    <CardHeader>
                      <CardTitle className="text-xl text-foreground">{getDuration(plan.durationKey)}</CardTitle>
                    </CardHeader>
                    <CardContent>
                    <div className="grid grid-cols-3 gap-4">
                       <div className="text-center">
                         <p className="text-sm text-muted-foreground mb-2">1 {t("viewPlans.pack")}</p>
                         <p className="text-2xl font-bold text-primary">
                           {isLoading ? <Skeleton className="h-8 w-16 mx-auto" /> : formatPrice(plan.pack1)}
                         </p>
                       </div>
                       <div className="text-center">
                         <p className="text-sm text-muted-foreground mb-2">2 {t("viewPlans.packs")}</p>
                         <p className="text-2xl font-bold text-primary">
                           {isLoading ? <Skeleton className="h-8 w-16 mx-auto" /> : formatPrice(plan.pack2)}
                         </p>
                       </div>
                       <div className="text-center">
                         <p className="text-sm text-muted-foreground mb-2">3 {t("viewPlans.packs")}</p>
                         <p className="text-2xl font-bold text-primary">
                           {isLoading ? <Skeleton className="h-8 w-16 mx-auto" /> : formatPrice(plan.pack3)}
                         </p>
                       </div>
                     </div>
                      <Button 
                        className="w-full mt-6 shadow-accent-glow"
                        variant="outline"
                        onClick={() => openPlanDetails({
                          id: `elite-${plan.durationKey}-1pack`,
                          name: `Elite Training - ${getDuration(plan.durationKey)}`,
                          price: formatPrice(plan.pack1),
                          duration: getDuration(plan.durationKey),
                          category: 'elite',
                          packType: '1 Pack (1 In-Person Session/Component/Week)',
                        })}
                    >
                      {t("viewPlans.viewDetails")} (1 {t("viewPlans.pack")})
                    </Button>
                    <Button 
                      className="w-full mt-2 shadow-accent-glow"
                      variant="outline"
                      onClick={() => openPlanDetails({
                          id: `elite-${plan.durationKey}-2pack`,
                          name: `Elite Training - ${getDuration(plan.durationKey)}`,
                          price: formatPrice(plan.pack2),
                          duration: getDuration(plan.durationKey),
                          category: 'elite',
                          packType: '2 Packs (1 In-Person Session/Component/Week)',
                        })}
                    >
                      {t("viewPlans.viewDetails")} (2 {t("viewPlans.packs")})
                    </Button>
                    <Button 
                      className="w-full mt-2 shadow-accent-glow"
                      variant="outline"
                      onClick={() => openPlanDetails({
                          id: `elite-${plan.durationKey}-3pack`,
                          name: `Elite Training - ${getDuration(plan.durationKey)}`,
                          price: formatPrice(plan.pack3),
                          duration: getDuration(plan.durationKey),
                          category: 'elite',
                          packType: '3 Packs (1 In-Person Session/Component/Week)',
                        })}
                    >
                      {t("viewPlans.viewDetails")} (3 {t("viewPlans.packs")})
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Premium Elite Plans (2 sessions/component) */}
          <div>
            <h3 className="text-2xl font-bold text-center mb-6 text-foreground">{t("viewPlans.premiumElite")}</h3>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
              {premiumElitePlans.map((plan) => (
                <Card key={plan.durationKey} className={`bg-card border-border ${plan.popular ? 'border-primary border-2' : ''} relative overflow-hidden`}>
                  {plan.popular && (
                    <Badge className="absolute top-4 right-4 bg-primary text-primary-foreground">
                      {t("viewPlans.mostPopular")}
                    </Badge>
                  )}
                    <CardHeader>
                      <CardTitle className="text-xl text-foreground">{getDuration(plan.durationKey)}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-3 gap-4">
                        <div className="text-center">
                          <p className="text-sm text-muted-foreground mb-2">1 {t("viewPlans.pack")}</p>
                          <p className="text-2xl font-bold text-primary">
                            {isLoading ? <Skeleton className="h-8 w-16 mx-auto" /> : formatPrice(plan.pack1)}
                          </p>
                        </div>
                        <div className="text-center">
                          <p className="text-sm text-muted-foreground mb-2">2 {t("viewPlans.packs")}</p>
                          <p className="text-2xl font-bold text-primary">
                            {isLoading ? <Skeleton className="h-8 w-16 mx-auto" /> : formatPrice(plan.pack2)}
                          </p>
                        </div>
                        <div className="text-center">
                          <p className="text-sm text-muted-foreground mb-2">3 {t("viewPlans.packs")}</p>
                          <p className="text-2xl font-bold text-primary">
                            {isLoading ? <Skeleton className="h-8 w-16 mx-auto" /> : formatPrice(plan.pack3)}
                          </p>
                        </div>
                      </div>
                      <Button 
                        className="w-full mt-6 shadow-accent-glow"
                        variant="outline"
                        onClick={() => openPlanDetails({
                          id: `premium-elite-${plan.durationKey}-1pack`,
                          name: `Premium Elite - ${getDuration(plan.durationKey)}`,
                          price: formatPrice(plan.pack1),
                          duration: getDuration(plan.durationKey),
                          category: 'elite',
                          packType: '1 Pack (2 In-Person Sessions/Component/Week)',
                        })}
                      >
                        {t("viewPlans.viewDetails")} (1 {t("viewPlans.pack")})
                      </Button>
                      <Button 
                        className="w-full mt-2 shadow-accent-glow"
                        variant="outline"
                        onClick={() => openPlanDetails({
                          id: `premium-elite-${plan.durationKey}-2pack`,
                          name: `Premium Elite - ${getDuration(plan.durationKey)}`,
                          price: formatPrice(plan.pack2),
                          duration: getDuration(plan.durationKey),
                          category: 'elite',
                          packType: '2 Packs (2 In-Person Sessions/Component/Week)',
                        })}
                      >
                        {t("viewPlans.viewDetails")} (2 {t("viewPlans.packs")})
                      </Button>
                      <Button 
                        className="w-full mt-2 shadow-accent-glow"
                        variant="outline"
                        onClick={() => openPlanDetails({
                          id: `premium-elite-${plan.durationKey}-3pack`,
                          name: `Premium Elite - ${getDuration(plan.durationKey)}`,
                          price: formatPrice(plan.pack3),
                          duration: getDuration(plan.durationKey),
                          category: 'elite',
                          packType: '3 Packs (2 In-Person Sessions/Component/Week)',
                        })}
                      >
                        {t("viewPlans.viewDetails")} (3 {t("viewPlans.packs")})
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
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

            {/* Striker Mastery System */}
            <div className="mb-8 mt-12">
              <h3 className="text-xl font-bold text-center mb-4 text-foreground">{t("viewPlans.strikerMastery")}</h3>
              <div className="max-w-md mx-auto">
                <Card className="bg-card border-primary border-2">
                  <CardContent className="p-6">
                    <p className="text-3xl font-bold text-primary text-center mb-4">
                      {isLoading ? <Skeleton className="h-9 w-32 mx-auto" /> : <>{formatPrice(350)}<span className="text-lg text-muted-foreground">{t("viewPlans.perMonth")}</span></>}
                    </p>
                    <ul className="space-y-2 mb-6">
                      <li className="flex items-start gap-2">
                        <Check className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                        <span className="text-muted-foreground">{t("viewPlans.fullPeriodization")}</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <Check className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                        <span className="text-muted-foreground">{t("viewPlans.weeklyVideoBreakdown")}</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <Check className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                        <span className="text-muted-foreground">{t("viewPlans.roleSpecificCombo")}</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <Check className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                        <span className="text-muted-foreground">{t("viewPlans.weakFootDev")}</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <Check className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                        <span className="text-muted-foreground">{t("viewPlans.biweeklyTesting")}</span>
                      </li>
                    </ul>
                    <Button 
                      className="w-full shadow-accent-glow"
                      variant="outline"
                      onClick={() => openPlanDetails({
                        id: 'striker-mastery-system',
                        name: 'Striker Mastery System',
                        price: formatPrice(350),
                        duration: 'Monthly',
                        category: 'football',
                        packType: 'Striker Mastery System',
                      })}
                    >
                      {t("viewPlans.viewDetails")}
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </div>

            {/* Elite No. 9 Blueprint */}
            <div className="mb-8">
              <h3 className="text-xl font-bold text-center mb-4 text-foreground">{t("viewPlans.eliteNo9")}</h3>
              <div className="max-w-md mx-auto">
                <Card className="bg-card border-primary border-2 relative">
                  <Badge className="absolute top-4 right-4 bg-primary text-primary-foreground">
                    {t("viewPlans.premium")}
                  </Badge>
                  <CardContent className="p-6">
                    <p className="text-3xl font-bold text-primary text-center mb-4">
                      {isLoading ? <Skeleton className="h-9 w-32 mx-auto" /> : <>{formatPrice(599)}<span className="text-lg text-muted-foreground">{t("viewPlans.perMonth")}</span></>}
                    </p>
                    <ul className="space-y-2 mb-6">
                      <li className="flex items-start gap-2">
                        <Check className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                        <span className="text-muted-foreground">{t("viewPlans.fullCustomPeriodization")}</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <Check className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                        <span className="text-muted-foreground">{t("viewPlans.fullMatchAnalysis")}</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <Check className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                        <span className="text-muted-foreground">{t("viewPlans.gymPitchTesting")}</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <Check className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                        <span className="text-muted-foreground">{t("viewPlans.nutritionGuidance")}</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <Check className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                        <span className="text-muted-foreground">{t("viewPlans.psychRoutines")}</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <Check className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                        <span className="text-muted-foreground">{t("viewPlans.unlimitedFeedback")}</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <Check className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                        <span className="text-muted-foreground">{t("viewPlans.tacticalIdentity")}</span>
                      </li>
                    </ul>
                    <Button 
                      className="w-full shadow-accent-glow"
                      variant="outline"
                      onClick={() => openPlanDetails({
                        id: 'elite-no9-blueprint',
                        name: 'Elite No. 9 Blueprint',
                        price: formatPrice(599),
                        duration: 'Monthly',
                        category: 'football',
                        packType: 'Elite No. 9 Blueprint',
                      })}
                    >
                      {t("viewPlans.viewDetails")}
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </div>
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

          {/* Comparison Table */}
          <div className="mt-20 max-w-6xl mx-auto">
            <h3 className="text-3xl font-bold text-center mb-8 text-foreground">{t("viewPlans.comparison.title")}</h3>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left p-4 text-foreground font-bold">{t("viewPlans.comparison.feature")}</th>
                    <th className="text-center p-4 text-foreground font-bold">{t("viewPlans.fitnessEnthusiast")}</th>
                    <th className="text-center p-4 text-foreground font-bold">{t("viewPlans.eliteTraining")}</th>
                    <th className="text-center p-4 text-foreground font-bold">{t("viewPlans.premiumElite")}</th>
                    <th className="text-center p-4 text-foreground font-bold">{t("viewPlans.footballTraining")}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-border/50">
                    <td className="p-4 text-muted-foreground">{t("viewPlans.comparison.weeklyCheckups")}</td>
                    <td className="p-4 text-center"><Check className="h-5 w-5 text-primary mx-auto" /></td>
                    <td className="p-4 text-center"><Check className="h-5 w-5 text-primary mx-auto" /></td>
                    <td className="p-4 text-center"><Check className="h-5 w-5 text-primary mx-auto" /></td>
                    <td className="p-4 text-center text-muted-foreground">—</td>
                  </tr>
                  <tr className="border-b border-border/50">
                    <td className="p-4 text-muted-foreground">{t("viewPlans.comparison.progressNotes")}</td>
                    <td className="p-4 text-center"><Check className="h-5 w-5 text-primary mx-auto" /></td>
                    <td className="p-4 text-center"><Check className="h-5 w-5 text-primary mx-auto" /></td>
                    <td className="p-4 text-center"><Check className="h-5 w-5 text-primary mx-auto" /></td>
                    <td className="p-4 text-center text-muted-foreground">—</td>
                  </tr>
                  <tr className="border-b border-border/50">
                    <td className="p-4 text-muted-foreground">{t("viewPlans.comparison.loadModifications")}</td>
                    <td className="p-4 text-center"><Check className="h-5 w-5 text-primary mx-auto" /></td>
                    <td className="p-4 text-center"><Check className="h-5 w-5 text-primary mx-auto" /></td>
                    <td className="p-4 text-center"><Check className="h-5 w-5 text-primary mx-auto" /></td>
                    <td className="p-4 text-center text-muted-foreground">—</td>
                  </tr>
                  <tr className="border-b border-border/50">
                    <td className="p-4 text-muted-foreground">{t("viewPlans.comparison.inPersonSessions")}</td>
                    <td className="p-4 text-center text-muted-foreground">6mo+</td>
                    <td className="p-4 text-center text-muted-foreground">1{t("viewPlans.comparison.perComponent")}</td>
                    <td className="p-4 text-center text-muted-foreground">2{t("viewPlans.comparison.perComponent")}</td>
                    <td className="p-4 text-center"><Check className="h-5 w-5 text-primary mx-auto" /></td>
                  </tr>
                  <tr className="border-b border-border/50">
                    <td className="p-4 text-muted-foreground">{t("viewPlans.comparison.nutritionGuidance")}</td>
                    <td className="p-4 text-center text-muted-foreground">2-3 {t("viewPlans.pack")}</td>
                    <td className="p-4 text-center text-muted-foreground">2-3 {t("viewPlans.pack")}</td>
                    <td className="p-4 text-center text-muted-foreground">2-3 {t("viewPlans.pack")}</td>
                    <td className="p-4 text-center text-muted-foreground">{t("viewPlans.eliteNo9")}</td>
                  </tr>
                  <tr className="border-b border-border/50">
                    <td className="p-4 text-muted-foreground">{t("viewPlans.comparison.psychologySupport")}</td>
                    <td className="p-4 text-center text-muted-foreground">3 {t("viewPlans.pack")}</td>
                    <td className="p-4 text-center text-muted-foreground">3 {t("viewPlans.pack")}</td>
                    <td className="p-4 text-center text-muted-foreground">3 {t("viewPlans.pack")}</td>
                    <td className="p-4 text-center text-muted-foreground">{t("viewPlans.eliteNo9")}</td>
                  </tr>
                  <tr className="border-b border-border/50">
                    <td className="p-4 text-muted-foreground">{t("viewPlans.comparison.videoAnalysis")}</td>
                    <td className="p-4 text-center text-muted-foreground">—</td>
                    <td className="p-4 text-center text-muted-foreground">—</td>
                    <td className="p-4 text-center text-muted-foreground">—</td>
                    <td className="p-4 text-center"><Check className="h-5 w-5 text-primary mx-auto" /></td>
                  </tr>
                  <tr className="border-b border-border/50">
                    <td className="p-4 text-muted-foreground">{t("viewPlans.comparison.startingPrice")}</td>
                    <td className="p-4 text-center text-primary font-bold">{formatPrice(65)}/mo</td>
                    <td className="p-4 text-center text-primary font-bold">{formatPrice(150)}/mo</td>
                    <td className="p-4 text-center text-primary font-bold">{formatPrice(260)}/mo</td>
                    <td className="p-4 text-center text-primary font-bold">{formatPrice(35)}/session</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* What's Included */}
          <div className="mt-20 max-w-4xl mx-auto">
            <h3 className="text-2xl font-bold text-center mb-8 text-foreground">{t("viewPlans.whatsIncluded.title")}</h3>
            <div className="grid md:grid-cols-3 gap-6">
              <Card className="bg-card border-border">
                <CardContent className="p-6">
                  <h4 className="font-bold text-lg mb-4 text-foreground">{t("viewPlans.whatsIncluded.pack1")}</h4>
                  <ul className="space-y-2">
                    <li className="flex items-start gap-2">
                      <Check className="h-5 w-5 text-primary mt-0.5" />
                      <span className="text-muted-foreground">{t("viewPlans.whatsIncluded.performanceDiagnostic")}</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="h-5 w-5 text-primary mt-0.5" />
                      <span className="text-muted-foreground">{t("viewPlans.whatsIncluded.trainingProgram")}</span>
                    </li>
                  </ul>
                </CardContent>
              </Card>

              <Card className="bg-card border-border">
                <CardContent className="p-6">
                  <h4 className="font-bold text-lg mb-4 text-foreground">{t("viewPlans.whatsIncluded.pack2")}</h4>
                  <ul className="space-y-2">
                    <li className="flex items-start gap-2">
                      <Check className="h-5 w-5 text-primary mt-0.5" />
                      <span className="text-muted-foreground">{t("viewPlans.whatsIncluded.everythingIn1")}</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="h-5 w-5 text-primary mt-0.5" />
                      <span className="text-muted-foreground">{t("viewPlans.whatsIncluded.nutritionGuidance")}</span>
                    </li>
                  </ul>
                </CardContent>
              </Card>

              <Card className="bg-card border-primary border-2">
                <CardContent className="p-6">
                  <h4 className="font-bold text-lg mb-4 text-primary">{t("viewPlans.whatsIncluded.pack3")}</h4>
                  <ul className="space-y-2">
                    <li className="flex items-start gap-2">
                      <Check className="h-5 w-5 text-primary mt-0.5" />
                      <span className="text-muted-foreground">{t("viewPlans.whatsIncluded.everythingIn2")}</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="h-5 w-5 text-primary mt-0.5" />
                      <span className="text-muted-foreground">{t("viewPlans.whatsIncluded.psychologySupport")}</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="h-5 w-5 text-primary mt-0.5" />
                      <span className="text-muted-foreground">{t("viewPlans.whatsIncluded.completeTracking")}</span>
                    </li>
                  </ul>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>

      <ScrollToTop />
      <Footer />
    </div>
  );
};

export default ViewPlans;