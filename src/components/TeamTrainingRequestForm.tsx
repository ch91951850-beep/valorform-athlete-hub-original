import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useTranslation } from "react-i18next";

interface TeamTrainingRequestFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const TeamTrainingRequestForm = ({ open, onOpenChange }: TeamTrainingRequestFormProps) => {
  const { t } = useTranslation();
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    currentLevel: "",
    numberOfPlayers: "",
    period: "",
    goals: "",
    components: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Create mailto link
    const subject = encodeURIComponent("Team Training Request");
    const body = encodeURIComponent(
      `Team Training Request\n\n` +
      `Name: ${formData.name}\n` +
      `Email: ${formData.email}\n` +
      `Current Level: ${formData.currentLevel}\n` +
      `Number of Players: ${formData.numberOfPlayers}\n` +
      `Period: ${formData.period}\n` +
      `Goals: ${formData.goals}\n` +
      `Components: ${formData.components}`
    );
    
    window.location.href = `mailto:teamtraininginquiry@valorform.com?subject=${subject}&body=${body}`;
    
    toast({
      title: t("teamTraining.requestSent"),
      description: t("teamTraining.requestSentDesc"),
    });
    
    onOpenChange(false);
    setFormData({
      name: "",
      email: "",
      currentLevel: "",
      numberOfPlayers: "",
      period: "",
      goals: "",
      components: "",
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">{t("teamTraining.title")}</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="name">{t("teamTraining.nameLabel")} *</Label>
            <Input
              id="name"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder={t("teamTraining.namePlaceholder")}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">{t("teamTraining.emailLabel")} *</Label>
            <Input
              id="email"
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder={t("teamTraining.emailPlaceholder")}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="currentLevel">{t("teamTraining.currentLevel")} *</Label>
            <Select
              required
              value={formData.currentLevel}
              onValueChange={(value) => setFormData({ ...formData, currentLevel: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder={t("teamTraining.selectLevel")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="beginner">{t("teamTraining.beginner")}</SelectItem>
                <SelectItem value="intermediate">{t("teamTraining.intermediate")}</SelectItem>
                <SelectItem value="advanced">{t("teamTraining.advanced")}</SelectItem>
                <SelectItem value="elite">{t("teamTraining.elite")}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="numberOfPlayers">{t("teamTraining.numberOfPlayers")} *</Label>
            <Input
              id="numberOfPlayers"
              type="number"
              min="1"
              required
              value={formData.numberOfPlayers}
              onChange={(e) => setFormData({ ...formData, numberOfPlayers: e.target.value })}
              placeholder={t("teamTraining.numberOfPlayersPlaceholder")}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="period">{t("teamTraining.trainingPeriod")} *</Label>
            <Select
              required
              value={formData.period}
              onValueChange={(value) => setFormData({ ...formData, period: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder={t("teamTraining.selectPeriod")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1">{t("teamTraining.1month")}</SelectItem>
                <SelectItem value="3">{t("teamTraining.3months")}</SelectItem>
                <SelectItem value="6">{t("teamTraining.6months")}</SelectItem>
                <SelectItem value="12">{t("teamTraining.12months")}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="components">{t("teamTraining.components")} *</Label>
            <Textarea
              id="components"
              required
              value={formData.components}
              onChange={(e) => setFormData({ ...formData, components: e.target.value })}
              placeholder={t("teamTraining.componentsPlaceholder")}
              className="min-h-[80px]"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="goals">{t("teamTraining.goals")} *</Label>
            <Textarea
              id="goals"
              required
              value={formData.goals}
              onChange={(e) => setFormData({ ...formData, goals: e.target.value })}
              placeholder={t("teamTraining.goalsPlaceholder")}
              className="min-h-[100px]"
            />
          </div>

          <div className="flex gap-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="flex-1">
              {t("teamTraining.cancel")}
            </Button>
            <Button type="submit" className="flex-1">
              {t("teamTraining.submitRequest")}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
