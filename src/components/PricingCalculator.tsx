import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCart } from "@/contexts/CartContext";
import { useToast } from "@/hooks/use-toast";
import { useCurrencyFormat } from "@/hooks/useCurrencyFormat";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "react-i18next";

export const PricingCalculator = () => {
  const [numPacks, setNumPacks] = useState(1);
  const [duration, setDuration] = useState("1");
  const { addItem } = useCart();
  const { toast } = useToast();
  const { formatPrice, isLoading } = useCurrencyFormat();
  const { t } = useTranslation();

  const packPricing: { [key: number]: number } = {
    1: 80,
    2: 144,
    3: 208,
    4: 272,
    5: 336,
    6: 400,
    7: 464,
    8: 528,
  };

  const durationMultiplier: { [key: string]: { multiplier: number; label: string } } = {
    "1": { multiplier: 1, label: "1 Month" },
    "3": { multiplier: 2.5, label: "3 Months" },
    "6": { multiplier: 4.5, label: "6 Months" },
    "12": { multiplier: 8.5, label: "12 Months" },
  };

  const calculatePrice = () => {
    const basePrice = packPricing[numPacks] || 0;
    const multiplier = durationMultiplier[duration]?.multiplier || 1;
    return (basePrice * multiplier).toFixed(0);
  };

  const handleAddToCart = () => {
    const price = `£${calculatePrice()}`;
    const durationLabel = durationMultiplier[duration]?.label || "1 Month";
    
    addItem({
      id: `calculator-${numPacks}-packs-${duration}-months-${Date.now()}`,
      name: `Football Training - ${numPacks}-Pack`,
      price: price,
      duration: durationLabel,
      category: "football",
      quantity: 1,
    });
    
    toast({
      title: "Added to cart!",
      description: `${numPacks}-Pack for ${durationLabel} has been added to your cart.`,
    });
  };

  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <CardTitle className="text-2xl text-foreground">Pricing Calculator</CardTitle>
        <p className="text-sm text-muted-foreground">
          Customize your training plan and see the cost
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-foreground mb-4">
            Number of Training Packs: {numPacks}
          </label>
          <Slider
            value={[numPacks]}
            onValueChange={(value) => setNumPacks(value[0])}
            min={1}
            max={8}
            step={1}
            className="mb-2"
          />
          <p className="text-xs text-muted-foreground">
            Each pack = 1 session per week
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-foreground mb-2">
            Duration
          </label>
          <Select value={duration} onValueChange={setDuration}>
            <SelectTrigger className="bg-background border-border">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1">1 Month</SelectItem>
              <SelectItem value="3">3 Months (Save 10%)</SelectItem>
              <SelectItem value="6">6 Months (Save 20%)</SelectItem>
              <SelectItem value="12">12 Months (Save 30%)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="bg-primary/10 p-6 rounded-lg border-2 border-primary">
          <div className="flex justify-between items-center mb-2">
            <span className="text-foreground font-semibold">{t("viewPlans.totalPrice", "Total Price")}:</span>
            <span className="text-4xl font-bold text-primary">
              {isLoading ? (
                <Skeleton className="h-10 w-24" />
              ) : (
                formatPrice(calculatePrice())
              )}
            </span>
          </div>
          <p className="text-xs text-muted-foreground">
            {numPacks} {t("viewPlans.pack", "pack")}{numPacks > 1 ? 's' : ''} × {durationMultiplier[duration]?.label}
          </p>
        </div>

        <Button onClick={handleAddToCart} className="w-full shadow-accent-glow" size="lg">
          Add to Cart
        </Button>
      </CardContent>
    </Card>
  );
};
