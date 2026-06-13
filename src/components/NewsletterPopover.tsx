import { useState } from "react";
import { Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { z } from "zod";
import { useTranslation } from "react-i18next";

// Email validation schema
const emailSchema = z.string()
  .trim()
  .toLowerCase()
  .email({ message: "Please enter a valid email address" })
  .max(254, { message: "Email must be less than 254 characters" });

const motivationalQuotes = [
  "Champions are made when no one is watching.",
  "The only bad workout is the one that didn't happen.",
  "Your body can stand almost anything. It's your mind you have to convince.",
  "Success is what comes after you stop making excuses.",
  "The pain you feel today will be the strength you feel tomorrow.",
  "Train insane or remain the same.",
  "Sweat is just fat crying.",
  "Don't wish for it. Work for it.",
  "The harder you work, the luckier you get.",
  "Every champion was once a contender who refused to give up.",
  "Push yourself because no one else is going to do it for you.",
  "Strength doesn't come from what you can do. It comes from overcoming the things you once thought you couldn't.",
  "Wake up with determination. Go to bed with satisfaction.",
  "The difference between try and triumph is just a little umph!",
  "Your limitation—it's only your imagination.",
  "Great things never come from comfort zones.",
  "Dream it. Wish it. Do it.",
  "Success doesn't just find you. You have to go out and get it.",
  "The harder the battle, the sweeter the victory.",
  "Don't stop when you're tired. Stop when you're done.",
];

export const NewsletterPopover = () => {
  const { t, i18n } = useTranslation();
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [currentQuote, setCurrentQuote] = useState(() => 
    motivationalQuotes[Math.floor(Math.random() * motivationalQuotes.length)]
  );
  const { toast } = useToast();

  const handleOpenChange = (open: boolean) => {
    if (open) {
      // Change quote every time popover opens
      setCurrentQuote(motivationalQuotes[Math.floor(Math.random() * motivationalQuotes.length)]);
    }
  };

  const handleSubscribe = async () => {
    // Validate email with zod
    const validationResult = emailSchema.safeParse(email);
    
    if (!validationResult.success) {
      toast({
        title: t("newsletter.invalidEmail"),
        description: t("newsletter.pleaseValidEmail"),
        variant: "destructive",
      });
      return;
    }

    const validatedEmail = validationResult.data;
    setIsLoading(true);
    
    try {
      // Insert subscriber into database (server-side constraint also validates)
      const { error: dbError } = await supabase
        .from("newsletter_subscribers")
        .insert({ email: validatedEmail });

      if (dbError) {
        if (dbError.code === "23505") {
          toast({
            title: t("newsletter.alreadySubscribed"),
            description: t("newsletter.alreadySubscribedDesc"),
          });
        } else if (dbError.code === "23514") {
          // Check constraint violation (invalid email format)
          toast({
            title: t("newsletter.invalidEmailFormat"),
            description: t("newsletter.pleaseValidEmail"),
            variant: "destructive",
          });
        } else {
          throw dbError;
        }
        setIsLoading(false);
        return;
      }

      // Send confirmation email via edge function
      const { error: emailError } = await supabase.functions.invoke("send-newsletter-confirmation", {
        body: { email: validatedEmail, language: i18n.language },
      });

      if (emailError) {
        // Log error without exposing email
        console.error("Error sending confirmation email");
      }

      setIsSubscribed(true);
      setEmail("");
      toast({
        title: t("newsletter.successSubscribed"),
        description: t("newsletter.checkInbox"),
      });
    } catch (error) {
      console.error("Subscription error");
      toast({
        title: t("newsletter.subscriptionFailed"),
        description: t("newsletter.somethingWrong"),
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Popover onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <Button variant="ghost" className="text-primary hover:text-primary/80 font-semibold px-4 py-2">
          <Mail className="h-4 w-4 mr-2" />
          {t("nav.newsletter")}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-6" align="end">
        <div className="space-y-4">
          <div className="text-center">
            <p className="text-sm italic text-muted-foreground mb-4">
              "{currentQuote}"
            </p>
          </div>
          
          {isSubscribed ? (
            <div className="text-center py-4">
              <p className="text-primary font-semibold">{t("newsletter.thankYou")}</p>
              <p className="text-sm text-muted-foreground mt-2">
                {t("newsletter.dailyTips")}
              </p>
            </div>
          ) : (
            <>
              <div className="space-y-2">
                <Input
                  type="email"
                  placeholder={t("newsletter.enterEmail")}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-background border-border"
                  maxLength={254}
                />
              </div>
              <Button 
                onClick={handleSubscribe} 
                disabled={isLoading}
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
              >
                {isLoading ? t("newsletter.subscribing") : t("newsletter.subscribe")}
              </Button>
              <p className="text-xs text-muted-foreground text-center">
                {t("newsletter.getTips")}
              </p>
            </>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
};