import { useEffect, useState } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { useTranslation } from "react-i18next";

export const WelcomePopup = () => {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setTimeout(() => setOpen(true), 500);
  }, []);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-md p-0 overflow-hidden border-2 border-primary">
        <div className="relative bg-gradient-to-br from-primary/20 to-background p-12 text-center">
          {/* Animated Football */}
          <div className="relative mb-6">
            <svg 
              className="h-32 w-32 mx-auto text-primary animate-bounce"
              viewBox="0 0 100 100"
              fill="currentColor"
            >
              <circle cx="50" cy="50" r="45" fill="currentColor"/>
              <path d="M 50,5 L 50,95 M 5,50 L 95,50" stroke="hsl(0 0% 10%)" strokeWidth="3" fill="none"/>
              <path d="M 17,17 Q 30,30 50,30 Q 70,30 83,17" stroke="hsl(0 0% 10%)" strokeWidth="3" fill="none"/>
              <path d="M 83,17 Q 70,30 70,50 Q 70,70 83,83" stroke="hsl(0 0% 10%)" strokeWidth="3" fill="none"/>
              <path d="M 83,83 Q 70,70 50,70 Q 30,70 17,83" stroke="hsl(0 0% 10%)" strokeWidth="3" fill="none"/>
              <path d="M 17,83 Q 30,70 30,50 Q 30,30 17,17" stroke="hsl(0 0% 10%)" strokeWidth="3" fill="none"/>
            </svg>
          </div>
          
          {/* Greeting */}
          <h2 className="text-3xl font-bold text-foreground mb-4">
            {t("welcomePopup.welcome")} ⚽
          </h2>
          <p className="text-lg text-muted-foreground mb-4">
            {t("welcomePopup.readyToTransform")}
          </p>
          <p className="text-sm text-muted-foreground italic">
            "{t("welcomePopup.quote")}"
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
};
