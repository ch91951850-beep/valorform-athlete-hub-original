import { Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCart, maxQtyFor, CartItem } from "@/contexts/CartContext";
import { useTranslation } from "react-i18next";

/** Minus / plus buttons for one cart line. A monthly plan is always bought once. */
export const QuantityStepper = ({ item }: { item: CartItem }) => {
  const { updateQuantity } = useCart();
  const { t } = useTranslation();
  const max = maxQtyFor(item);

  if (max <= 1) {
    return <p className="text-sm text-muted-foreground mt-1">{t("cart.quantity")}: {item.quantity}</p>;
  }
  return (
    <div className="flex items-center gap-2 mt-2">
      <span className="text-sm text-muted-foreground">{t("cart.quantity")}:</span>
      <Button
        type="button"
        variant="outline"
        size="icon"
        className="h-8 w-8"
        disabled={item.quantity <= 1}
        onClick={() => updateQuantity(item.id, item.quantity - 1)}
        aria-label={t("a11y.decreaseQuantity", { name: item.name })}
      >
        <Minus className="h-4 w-4" />
      </Button>
      <span className="w-6 text-center font-semibold text-foreground" aria-live="polite">{item.quantity}</span>
      <Button
        type="button"
        variant="outline"
        size="icon"
        className="h-8 w-8"
        disabled={item.quantity >= max}
        onClick={() => updateQuantity(item.id, item.quantity + 1)}
        aria-label={t("a11y.increaseQuantity", { name: item.name })}
      >
        <Plus className="h-4 w-4" />
      </Button>
    </div>
  );
};
