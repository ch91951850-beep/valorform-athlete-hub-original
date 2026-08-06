import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useTranslation } from "react-i18next";
import { ChevronDown } from "lucide-react";

interface ContactFormProps {
  showCategorySelection?: boolean;
}

export const ContactForm = ({ showCategorySelection = false }: ContactFormProps) => {
  const { toast } = useToast();
  const { t, i18n } = useTranslation();
  const [showDetails, setShowDetails] = useState(false);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);

    const messageValue = (formData.get("message") as string) || "";
    const improvementValue = (formData.get("improvement") as string) || "";
    const whyValue = (formData.get("why") as string) || "";

    const urlPattern = /(https?:\/\/[^\s]+)|(www\.[^\s]+)|([a-zA-Z0-9]+-?[a-zA-Z0-9]+\.(com|org|net|edu|gov|co\.[a-z]{2}))/gi;

    if (urlPattern.test(messageValue) || urlPattern.test(improvementValue) || urlPattern.test(whyValue)) {
      toast({
        title: t("contactForm.error"),
        description: t("contactForm.noLinksAllowed"),
        variant: "destructive",
      });
      return;
    }

    const name = (formData.get("name") as string) || "";
    const email = (formData.get("email") as string) || "";
    const category = (formData.get("category") as string) || "";
    const language = (formData.get("language") as string) || i18n.language;
    const trainingType = (formData.get("trainingType") as string) || "";
    const currentFrequency = (formData.get("currentFrequency") as string) || "";
    const desiredFrequency = (formData.get("desiredFrequency") as string) || "";
    const subject = (formData.get("subject") as string) || `Contact request — ${name}`;

    const lines = [
      `Name: ${name}`,
      `Email: ${email}`,
      category ? `Category: ${category}` : "",
      `Language: ${language}`,
      trainingType ? `Training Type: ${trainingType}` : "",
      currentFrequency ? `Current Training Frequency: ${currentFrequency}/week` : "",
      desiredFrequency ? `Desired Training Frequency: ${desiredFrequency}/week` : "",
      improvementValue ? `\nWhat needs improvement:\n${improvementValue}` : "",
      whyValue ? `\nWhy:\n${whyValue}` : "",
      `\nMessage:\n${messageValue}`,
    ].filter(Boolean);

    const mailtoLink = `mailto:support@valorform.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join("\n"))}`;
    window.location.href = mailtoLink;

    toast({
      title: t("contactForm.formSubmitted"),
      description: t("contactForm.emailClientOpen"),
    });
    form.reset();
  };

  const frequencyOptions = Array.from({ length: 14 }, (_, i) => i + 1);

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label htmlFor="cf-name" className="block text-sm font-medium text-foreground mb-2">{t("contactForm.name")} *</label>
        <Input id="cf-name" name="name" required maxLength={100} className="bg-background border-border" />
      </div>

      <div>
        <label htmlFor="cf-email" className="block text-sm font-medium text-foreground mb-2">{t("contactForm.email")} *</label>
        <Input id="cf-email" name="email" type="email" required maxLength={255} className="bg-background border-border" />
      </div>

      {showCategorySelection && (
        <div>
          <label htmlFor="cf-category" className="block text-sm font-medium text-foreground mb-2">{t("contactForm.interestedIn")} *</label>
          <Select name="category" required>
            <SelectTrigger id="cf-category" className="bg-background border-border">
              <SelectValue placeholder={t("contactForm.selectCategory")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="football">{t("contactForm.football")}</SelectItem>
              <SelectItem value="fitness">{t("contactForm.fitness")}</SelectItem>
              <SelectItem value="elite">{t("contactForm.elite")}</SelectItem>
            </SelectContent>
          </Select>
        </div>
      )}

      <div>
        <label htmlFor="cf-message" className="block text-sm font-medium text-foreground mb-2">{t("contactForm.message")} *</label>
        <Textarea
          id="cf-message"
          name="message"
          required
          maxLength={2000}
          className="bg-background border-border min-h-32"
          placeholder={t("contactForm.messagePlaceholder")}
        />
      </div>

      <p className="text-xs text-muted-foreground">{t("contactForm.step1Hint")}</p>

      <button
        type="button"
        onClick={() => setShowDetails((v) => !v)}
        aria-expanded={showDetails}
        aria-controls="cf-details"
        className="flex w-full items-center justify-between rounded-md border border-border bg-background px-4 py-3 text-sm font-medium text-foreground transition-colors hover:border-primary"
      >
        <span>{showDetails ? t("contactForm.hideDetails") : t("contactForm.addDetails")}</span>
        <ChevronDown className={`h-4 w-4 transition-transform ${showDetails ? "rotate-180" : ""}`} aria-hidden="true" />
      </button>

      {showDetails && (
        <div id="cf-details" className="space-y-6 border-l-2 border-primary/40 pl-4">
          <div>
            <label htmlFor="cf-language" className="block text-sm font-medium text-foreground mb-2">
              {t("contactForm.language")} <span className="text-muted-foreground">({t("contactForm.optional")})</span>
            </label>
            <Select name="language">
              <SelectTrigger id="cf-language" className="bg-background border-border">
                <SelectValue placeholder={t("contactForm.selectLanguage")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="english">{t("contactForm.english")}</SelectItem>
                <SelectItem value="german">{t("contactForm.german")}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <label htmlFor="cf-trainingType" className="block text-sm font-medium text-foreground mb-2">
              {t("contactForm.trainingType")} <span className="text-muted-foreground">({t("contactForm.optional")})</span>
            </label>
            <Select name="trainingType">
              <SelectTrigger id="cf-trainingType" className="bg-background border-border">
                <SelectValue placeholder={t("contactForm.selectTrainingType")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="personal">{t("contactForm.personal")}</SelectItem>
                <SelectItem value="team">{t("contactForm.team")}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="cf-currentFrequency" className="block text-sm font-medium text-foreground mb-2">{t("contactForm.currentFrequency")}</label>
              <Select name="currentFrequency">
                <SelectTrigger id="cf-currentFrequency" className="bg-background border-border">
                  <SelectValue placeholder={t("contactForm.timesWeek")} />
                </SelectTrigger>
                <SelectContent>
                  {frequencyOptions.map((num) => (
                    <SelectItem key={num} value={num.toString()}>
                      {num}{t("contactForm.perWeek")}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label htmlFor="cf-desiredFrequency" className="block text-sm font-medium text-foreground mb-2">{t("contactForm.desiredFrequency")}</label>
              <Select name="desiredFrequency">
                <SelectTrigger id="cf-desiredFrequency" className="bg-background border-border">
                  <SelectValue placeholder={t("contactForm.timesWeek")} />
                </SelectTrigger>
                <SelectContent>
                  {frequencyOptions.map((num) => (
                    <SelectItem key={num} value={num.toString()}>
                      {num}{t("contactForm.perWeek")}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <label htmlFor="cf-improvement" className="block text-sm font-medium text-foreground mb-2">{t("contactForm.whatImprove")}</label>
            <Textarea
              id="cf-improvement"
              name="improvement"
              maxLength={1000}
              className="bg-background border-border min-h-24"
              placeholder={t("contactForm.whatImprovePlaceholder")}
            />
          </div>

          <div>
            <label htmlFor="cf-why" className="block text-sm font-medium text-foreground mb-2">{t("contactForm.whyImprove")}</label>
            <Textarea
              id="cf-why"
              name="why"
              maxLength={1000}
              className="bg-background border-border min-h-24"
              placeholder={t("contactForm.whyImprovePlaceholder")}
            />
          </div>

          <div>
            <label htmlFor="cf-subject" className="block text-sm font-medium text-foreground mb-2">{t("contactForm.subject")}</label>
            <Input
              id="cf-subject"
              name="subject"
              maxLength={150}
              className="bg-background border-border"
              placeholder={t("contactForm.subjectPlaceholder")}
            />
          </div>
        </div>
      )}

      <Button type="submit" className="w-full shadow-accent-glow" size="lg">
        {t("contactForm.submit")}
      </Button>
    </form>
  );
};
