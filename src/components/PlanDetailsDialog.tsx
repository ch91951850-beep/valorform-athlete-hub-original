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

// Plan features data
export const getPlanFeatures = (category: string, packType: string): string[] => {
  if (category === 'fitness') {
    const baseFeatures = [
      "Weekly 30-minute check-ups",
      "Progress notes and tracking",
      "Load and diet modifications",
    ];
    
    if (packType.includes('1 Pack') || packType.includes('1-Pack')) {
      return [...baseFeatures, "Personalized training program"];
    } else if (packType.includes('2 Pack') || packType.includes('2-Pack')) {
      return [...baseFeatures, "Training + Nutrition OR Psychology", "Dual progress tracking"];
    } else {
      return [...baseFeatures, "Training + Nutrition + Psychology", "Complete holistic development"];
    }
  }
  
  if (category === 'elite') {
    const baseFeatures = [
      "Weekly 30-minute check-ups",
      "Detailed progress notes",
      "Load and diet modifications",
      "Elite-level feedback",
    ];
    
    if (packType.includes('1 session') || packType.includes('1 In-Person')) {
      return [...baseFeatures, "1 in-person session per component per week"];
    } else {
      return [...baseFeatures, "2 in-person sessions per component per week", "Premium support"];
    }
  }
  
  if (category === 'football') {
    if (packType.includes('Striker Mastery')) {
      return [
        "Full periodization",
        "Weekly video breakdown (short clips)",
        "Role-specific gym + pitch combo",
        "Weak foot development",
        "Bi-weekly performance testing",
      ];
    } else if (packType.includes('Elite No. 9')) {
      return [
        "Full custom periodization",
        "Full match video analysis every week",
        "Gym + pitch testing",
        "Nutrition guidance",
        "Psychological performance routines",
        "Unlimited coach feedback",
        "Tactical identity building",
      ];
    } else if (packType.includes('Solo')) {
      return [
        "45-minute sessions",
        "1 session per week",
        "Individual coaching",
        "Personalized drills",
        "Trainer suggestions included",
      ];
    } else if (packType.includes('Dual')) {
      return [
        "45-minute sessions",
        "1 session per week",
        "Training for 2 athletes",
        "Athletes must be same age (±1 year)",
        "Similar skill level required",
        "Save vs solo training",
      ];
    } else if (packType.includes('Trio')) {
      return [
        "45-minute sessions",
        "1 session per week",
        "Training for 3 athletes",
        "Athletes must be same age (±1 year)",
        "Similar skill level required",
        "Maximum savings",
      ];
    } else if (packType.includes('Striker Special')) {
      return [
        "45-minute sessions",
        "1 session per week",
        "Striker-focused training",
        "Finishing drills",
        "Movement patterns",
        "Goal-scoring techniques",
      ];
    }
  }
  
  return ["Personalized program", "Expert guidance", "Progress tracking"];
};