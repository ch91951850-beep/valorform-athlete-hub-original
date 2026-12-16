import { Button } from "@/components/ui/button";
import { useTranslation } from "react-i18next";

/**
 * Shown where the payment or billing page cannot open by itself (inside
 * another page's frame): a link the visitor taps, opening in a new tab.
 */
export const PaymentLinkNotice = ({ url, kind = "payment" }: { url: string; kind?: "payment" | "billing" }) => {
  const { t } = useTranslation();
  if (!url) return null;
  const key = kind === "billing" ? "openBilling" : "openPayment";
  return (
    <div className="rounded-lg border border-primary/50 p-4 space-y-3 mb-4" role="status">
      <p className="font-semibold text-foreground">{t(`checkout.${key}Title`)}</p>
      <p className="text-sm text-muted-foreground">{t(`checkout.${key}Desc`)}</p>
      <Button asChild className="w-full">
        <a href={url} target="_blank" rel="noopener noreferrer">{t(`checkout.${key}Button`)}</a>
      </Button>
    </div>
  );
};
