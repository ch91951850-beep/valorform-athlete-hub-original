import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Check } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

interface DurationOption {
  duration: string;
  price: string;
  discount?: string;
}

interface DurationSelectionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  planName: string;
  packType: string;
  options: DurationOption[];
  onSelect: (duration: string, price: string) => void;
}

export const DurationSelectionDialog = ({
  open,
  onOpenChange,
  planName,
  packType,
  options,
  onSelect,
}: DurationSelectionDialogProps) => {
  const { t } = useTranslation();
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const handleConfirm = () => {
    if (selectedIndex !== null) {
      const selected = options[selectedIndex];
      onSelect(selected.duration, selected.price);
      onOpenChange(false);
      setSelectedIndex(null);
    }
  };

  const handleClose = (open: boolean) => {
    onOpenChange(open);
    if (!open) {
      setSelectedIndex(null);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-md bg-card border-border">
        <DialogHeader>
          <DialogTitle className="text-2xl text-foreground">{planName}</DialogTitle>
          <p className="text-muted-foreground text-sm">{packType}</p>
        </DialogHeader>

        <div className="space-y-4">
          <p className="text-muted-foreground">{t("dialogs.selectDuration")}</p>

          <div className="space-y-3">
            {options.map((option, index) => (
              <button
                key={option.duration}
                onClick={() => setSelectedIndex(index)}
                className={`w-full p-4 rounded-lg border-2 transition-all text-left flex items-center justify-between ${
                  selectedIndex === index
                    ? "border-primary bg-primary/10"
                    : "border-border hover:border-primary/50 bg-background/50"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
                      selectedIndex === index
                        ? "border-primary bg-primary"
                        : "border-muted-foreground"
                    }`}
                  >
                    {selectedIndex === index && (
                      <Check className="w-3 h-3 text-primary-foreground" />
                    )}
                  </div>
                  <div>
                    <span className="font-semibold text-foreground">{option.duration}</span>
                    {option.discount && (
                      <span className="text-xs text-primary ml-2">({option.discount})</span>
                    )}
                  </div>
                </div>
                <span className="text-xl font-bold text-primary">{option.price}</span>
              </button>
            ))}
          </div>

          <Button
            className="w-full"
            size="lg"
            disabled={selectedIndex === null}
            onClick={handleConfirm}
          >
            {t("dialogs.addToCart")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
