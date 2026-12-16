import { viewCartAction } from "@/lib/cartToast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Check } from "lucide-react";
import { useCart } from "@/contexts/CartContext";
import { toast } from "@/hooks/use-toast";
import { useState } from "react";
import { getStripePriceId } from "@/lib/stripePrices";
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

interface PlanDetailsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  plan: PlanDetails | null;
}

export const PlanDetailsDialog = ({ open, onOpenChange, plan }: PlanDetailsDialogProps) => {
  const { t } = useTranslation();
  const { addItem } = useCart();
  const [showNotification, setShowNotification] = useState(false);
  const { formatPrice, isLoading } = useCurrencyFormat();

  const handleAddToCart = () => {
    if (!plan) return;
    
    // Get the Stripe price ID for this plan
    const priceId = getStripePriceId(plan.category, plan.packType, plan.duration);
    
    addItem({
      id: plan.id,
      name: plan.name,
      price: plan.price,
      duration: plan.duration,
      category: plan.category,
      packType: plan.packType,
      quantity: 1,
      priceId: priceId || undefined,
    });
    
    onOpenChange(false);
    setShowNotification(true);
    
    // Auto-hide notification after 5 seconds
    setTimeout(() => {
      setShowNotification(false);
    }, 5000);
    
    toast({
      action: viewCartAction(t("cart.viewCart")),
      title: t("common.addedToCart"),
      description: `${plan.name} ${t("common.hasBeenAdded")}`,
      duration: 5000,
    });
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-md bg-card border-border">
          <DialogHeader>
            <DialogTitle className="text-2xl text-foreground">{plan?.name}</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-6">
            <div className="text-center">
              <p className="text-4xl font-bold text-primary">
                {isLoading ? (
                  <Skeleton className="h-10 w-32 mx-auto" />
                ) : (
                  plan?.price ? formatPrice(plan.price) : null
                )}
              </p>
              <p className="text-muted-foreground">{plan?.duration}</p>
              {plan?.packType && (
                <p className="text-sm text-muted-foreground mt-1">{plan.packType}</p>
              )}
            </div>
            
            <div>
              <h4 className="font-semibold text-foreground mb-3">{t("dialogs.whatsIncluded")}</h4>
              <ul className="space-y-2">
                {plan?.features.map((feature, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <Check className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                    <span className="text-muted-foreground">{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
            
            <Button 
              className="w-full shadow-accent-glow" 
              size="lg"
              onClick={handleAddToCart}
            >
              {t("dialogs.addToCart")}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};
// Per-service bullet lists (mirrors ServiceIncludes) shown in the dialog for category='service'.
const SERVICE_BULLETS: Record<string, string[]> = {
  "assess-body-comp": [
    "Accurate body composition assessment",
    "Fat mass and lean mass evaluation",
    "Progress tracking baseline",
    "Professional measurement report",
  ],
  "assess-evaluation": [
    "Training and performance assessment",
    "Movement screening",
    "Goal and needs analysis",
    "Individual recommendations",
  ],
  "assess-fat-analysis": [
    "Detailed body fat assessment",
    "Comprehensive results report",
    "Key improvement areas identified",
    "Actionable recommendations",
  ],
  "assess-full-eval": [
    "Speed, agility, and power assessment",
    "Mobility and movement analysis",
    "Strength and conditioning evaluation",
    "Individual performance report",
  ],
};

// Updated bullet lists for Football and Athletic Individual Coaching (per latest spec).
// Shown in /view-plans details dialog regardless of pack tier (Solo/Dual/Trio/Striker).
const FOOTBALL_BULLETS: string[] = [
  "Technical skill development",
  "Passing, shooting, and ball control",
  "Position-specific training",
  "Decision-making under pressure",
  "Match-relevant drills",
  "Individual performance feedback",
  "Sessions in Munich & surrounding areas (in-person)",
];

const ATHLETIC_BULLETS: string[] = [
  "Sport-specific athletic development",
  "Speed, acceleration, and agility training",
  "Power and explosive performance development",
  "Strength and conditioning",
  "Injury risk reduction strategies",
  "Individualized coaching and programming",
  "Sessions in Munich & surrounding areas (in-person)",
];

// Plan features data - now accepts a translation function
export const getPlanFeatures = (category: string, packType: string, t?: (key: string) => string, id?: string): string[] => {
  const tr = t || ((key: string) => key);

  if (category === 'service' && id && SERVICE_BULLETS[id]) {
    return SERVICE_BULLETS[id];
  }

  // /view-plans Athletic Individual Coaching cards (id starts with "athletic-")
  if (id && id.startsWith('athletic-')) {
    return ATHLETIC_BULLETS;
  }
  // /view-plans Football Individual Coaching cards (id starts with "football-")
  if (id && id.startsWith('football-')) {
    return FOOTBALL_BULLETS;
  }

  if (category === 'fitness') {
    const baseFeatures = [
      tr("planFeatures.fitness.weeklyCheckups"),
      tr("planFeatures.fitness.progressNotes"),
      tr("planFeatures.fitness.loadDietMods"),
    ];

    if (packType.includes('1 Pack') || packType.includes('1-Pack')) {
      return [...baseFeatures, tr("planFeatures.fitness.personalizedProgram")];
    } else if (packType.includes('2 Pack') || packType.includes('2-Pack')) {
      return [...baseFeatures, tr("planFeatures.fitness.trainingNutritionOrPsych"), tr("planFeatures.fitness.dualTracking")];
    } else {
      return [...baseFeatures, tr("planFeatures.fitness.trainingNutritionPsych"), tr("planFeatures.fitness.completeHolistic")];
    }
  }

  if (category === 'elite') {
    const baseFeatures = [
      tr("planFeatures.elite.weeklyCheckups"),
      tr("planFeatures.elite.detailedNotes"),
      tr("planFeatures.elite.loadDietMods"),
      tr("planFeatures.elite.eliteFeedback"),
    ];

    if (packType.includes('1 session') || packType.includes('1 In-Person')) {
      return [...baseFeatures, tr("planFeatures.elite.oneInPerson")];
    } else {
      return [...baseFeatures, tr("planFeatures.elite.twoInPerson"), tr("planFeatures.elite.premiumSupport")];
    }
  }

  if (category === 'football') {
    if (packType.includes('Striker Mastery')) {
      return [
        tr("planFeatures.football.fullPeriodization"),
        tr("planFeatures.football.weeklyVideoBreakdown"),
        tr("planFeatures.football.roleSpecificCombo"),
        tr("planFeatures.football.weakFootDev"),
        tr("planFeatures.football.biweeklyTesting"),
      ];
    } else if (packType.includes('Elite No. 9')) {
      return [
        tr("planFeatures.football.customPeriodization"),
        tr("planFeatures.football.fullMatchAnalysis"),
        tr("planFeatures.football.gymPitchTesting"),
        tr("planFeatures.football.nutritionGuidance"),
        tr("planFeatures.football.psychPerformance"),
        tr("planFeatures.football.unlimitedFeedback"),
        tr("planFeatures.football.tacticalIdentity"),
      ];
    } else if (packType.includes('Solo')) {
      return [
        tr("planFeatures.football.45minSessions"),
        tr("planFeatures.football.onePerWeek"),
        tr("planFeatures.football.individualCoaching"),
        tr("planFeatures.football.personalizedDrills"),
        tr("planFeatures.football.trainerSuggestions"),
      ];
    } else if (packType.includes('Dual')) {
      return [
        tr("planFeatures.football.45minSessions"),
        tr("planFeatures.football.onePerWeek"),
        tr("planFeatures.football.twoAthletes"),
        tr("planFeatures.football.sameAge"),
        tr("planFeatures.football.similarSkill"),
        tr("planFeatures.football.saveVsSolo"),
      ];
    } else if (packType.includes('Trio')) {
      return [
        tr("planFeatures.football.45minSessions"),
        tr("planFeatures.football.onePerWeek"),
        tr("planFeatures.football.threeAthletes"),
        tr("planFeatures.football.sameAge"),
        tr("planFeatures.football.similarSkill"),
        tr("planFeatures.football.maxSavings"),
      ];
    } else if (packType.includes('Striker Special')) {
      return [
        tr("planFeatures.football.45minSessions"),
        tr("planFeatures.football.onePerWeek"),
        tr("planFeatures.football.strikerFocused"),
        tr("planFeatures.football.finishingDrills"),
        tr("planFeatures.football.movementPatterns"),
        tr("planFeatures.football.goalScoringTech"),
      ];
    }
  }

  return [tr("planFeatures.default.personalizedProgram"), tr("planFeatures.default.expertGuidance"), tr("planFeatures.default.progressTracking")];
};