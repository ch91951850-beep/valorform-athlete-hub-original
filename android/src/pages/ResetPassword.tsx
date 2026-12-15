import { useState, useEffect } from "react";
import { useConnectAccount } from "@/hooks/useUserProfile";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Eye, EyeOff, Loader2, Lock, CheckCircle } from "lucide-react";
import { z } from "zod";

const ResetPassword = () => {
  const { t } = useTranslation();
  useConnectAccount();

  const passwordSchema = z.string()
    .min(6, { message: t("authPages.resetPassword.validation.passwordMinLength") })
    .max(72, { message: t("authPages.resetPassword.validation.passwordMaxLength") });
  const { toast } = useToast();
  const navigate = useNavigate();

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isValidSession, setIsValidSession] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);

  useEffect(() => {
    // Check if user came from password reset email
    const checkSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      
      // Check for recovery event
      const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
        if (event === "PASSWORD_RECOVERY") {
          setIsValidSession(true);
        }
      });

      if (session) {
        setIsValidSession(true);
      }
      setCheckingSession(false);

      return () => subscription.unsubscribe();
    };

    checkSession();
  }, []);

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();

    const passwordResult = passwordSchema.safeParse(newPassword);
    if (!passwordResult.success) {
      toast({
        title: t("auth.invalidPassword"),
        description: passwordResult.error.issues[0]?.message,
        variant: "destructive",
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      toast({
        title: t("settings.passwordsDoNotMatch"),
        description: t("auth.passwordsMustMatch"),
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);

    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    });

    if (error) {
      toast({
        title: t("auth.resetFailed"),
        description: error.message,
        variant: "destructive",
      });
      setIsLoading(false);
      return;
    }

    setIsSuccess(true);
    toast({
      title: t("auth.passwordResetSuccess"),
      description: t("auth.passwordResetSuccessDesc"),
    });
    setIsLoading(false);

    // Redirect after delay
    setTimeout(() => {
      navigate("/");
    }, 3000);
  };

  if (checkingSession) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isValidSession && !isSuccess) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <main id="main-content">
        <div className="pt-32 pb-20 px-4">
          <div className="container mx-auto max-w-md">
            <Card className="bg-card border-border">
              <CardContent className="p-8 text-center">
                <Lock className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h2 className="text-xl font-bold text-foreground mb-2">{t("auth.invalidResetLink")}</h2>
                <p className="text-muted-foreground mb-4">{t("auth.invalidResetLinkDesc")}</p>
                <Button onClick={() => navigate("/login")} className="w-full">
                  {t("auth.backToLogin")}
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <main id="main-content">

      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-md">
          {isSuccess ? (
            <Card className="bg-card border-border">
              <CardContent className="p-8 text-center">
                <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
                <h2 className="text-2xl font-bold text-foreground mb-2">{t("auth.passwordResetSuccess")}</h2>
                <p className="text-muted-foreground mb-4">{t("auth.passwordResetSuccessDesc")}</p>
                <p className="text-sm text-muted-foreground">{t("auth.redirecting")}</p>
              </CardContent>
            </Card>
          ) : (
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-2xl text-foreground flex items-center gap-2">
                  <Lock className="h-6 w-6 text-primary" />
                  {t("auth.setNewPassword")}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleResetPassword} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      {t("settings.newPassword")}
                    </label>
                    <div className="relative">
                      <Input
                        type={showNewPassword ? "text" : "password"}
                        required
                        className="bg-background border-border pr-10"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        maxLength={72}
                      />
                      <button
                        type="button"
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                        onClick={() => setShowNewPassword(!showNewPassword)}
                      >
                        {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      {t("auth.passwordMinLength")}
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      {t("settings.confirmPassword")}
                    </label>
                    <div className="relative">
                      <Input
                        type={showConfirmPassword ? "text" : "password"}
                        required
                        className="bg-background border-border pr-10"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        maxLength={72}
                      />
                      <button
                        type="button"
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      >
                        {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  <Button type="submit" className="w-full shadow-accent-glow" disabled={isLoading}>
                    {isLoading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                        {t("auth.updating")}
                      </>
                    ) : (
                      t("auth.updatePassword")
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      </main>
      <Footer />
    </div>
  );
};

export default ResetPassword;
