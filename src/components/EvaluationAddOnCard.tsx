import { viewCartAction } from "@/lib/cartToast";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useCart } from "@/contexts/CartContext";
import { useToast } from "@/hooks/use-toast";
import { useCurrencyFormat } from "@/hooks/useCurrencyFormat";
import { useTranslation } from "react-i18next";
import { Plus } from "lucide-react";

/**
 * "Add-on: Evaluation (€69)" card.
 * Drop into any category/plan page section. Sorts alphabetically by name
 * alongside other add-ons (Evaluation starts with "E").
 */
export const EvaluationAddOnCard = () => {
  const { addItem } = useCart();
  const { toast } = useToast();
  const { formatPrice } = useCurrencyFormat();
  const { t } = useTranslation();

  const handleAdd = () => {
    addItem({
      id: "service-evaluation",
      name: t("evaluationAddOn.title"),
      price: formatPrice(69),
      duration: "60 min",
      category: "service",
      packType: "Evaluation",
      quantity: 1,
    });
    toast({
      action: viewCartAction(t("cart.viewCart")),
      title: t("common.addedToCart", "Added to cart"),
      description: `${t("evaluationAddOn.title")} (${formatPrice(69)})`,
    });
  };

  return (
    <Card className="bg-card border-border hover:border-primary transition-colors">
      <CardContent className="p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <Badge variant="outline" className="text-xs">{t("evaluationAddOn.badge")}</Badge>
            <h3 className="text-xl font-bold text-foreground break-words">{t("evaluationAddOn.title")}</h3>
          </div>
          <p className="text-sm text-muted-foreground max-w-xl break-words">
            {t("evaluationAddOn.description")}
          </p>
        </div>
        <div className="flex items-center gap-4 shrink-0">
          <span className="text-2xl font-bold text-primary whitespace-nowrap">{formatPrice(69)}</span>
          <Button onClick={handleAdd} size="sm">
            <Plus className="w-4 h-4 mr-1" /> {t("evaluationAddOn.add")}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default EvaluationAddOnCard;

