import { Button, type ButtonProps } from "@/components/ui/button";
import { Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTranslation } from "react-i18next";

/**
 * Animated "Coming Soon" button — replaces the purchase CTA for services
 * that are not yet bookable. Disabled by design with a shimmering animation.
 */
export const ComingSoonButton = ({ className, size = "lg", ...props }: ButtonProps) => {
  const { t } = useTranslation();
  return (
    <Button
      type="button"
      size={size}
      disabled
      aria-disabled="true"
      {...props}
      className={cn(
        "coming-soon-btn w-full disabled:opacity-100 disabled:pointer-events-none",
        className,
      )}
    >
      <span className="relative z-10 flex items-center gap-2">
        <Sparkles className="h-4 w-4" />
        {t("common.comingSoon", "Coming Soon")}
      </span>
    </Button>
  );
};

export default ComingSoonButton;
