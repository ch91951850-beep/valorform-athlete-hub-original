import { useEffect, useState } from "react";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useTranslation } from "react-i18next";
import { useNavigate, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { CheckCircle, XCircle, Loader2, Mail, RefreshCw } from "lucide-react";
import { toast } from "sonner";

const VerifyEmail = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState<"loading" | "success" | "error" | "pending">("loading");
  const [message, setMessage] = useState("");
  const [isResending, setIsResending] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);

  const handleResendEmail = async () => {
    if (!userEmail) {
      toast.error(t("auth.noEmailFound"));
      return;
    }
    
    setIsResending(true);
    try {
      const { error } = await supabase.auth.resend({
        type: "signup",
        email: userEmail,
        options: {
          emailRedirectTo: `${window.location.origin}/verify-email`,
        },
      });
      
      if (error) {
        toast.error(error.message);
      } else {
        toast.success(t("auth.verificationEmailResent"));
      }
    } catch (err) {
      toast.error(t("auth.resendFailed"));
    } finally {
      setIsResending(false);
    }
  };

  useEffect(() => {
    const handleEmailVerification = async () => {
      // Check if this is a verification callback
      const token_hash = searchParams.get("token_hash");
      const type = searchParams.get("type");

      if (token_hash && type === "email") {
        const { error } = await supabase.auth.verifyOtp({
          token_hash,
          type: "email",
        });

        if (error) {
          setStatus("error");
          setMessage(error.message);
        } else {
          setStatus("success");
          setMessage(t("auth.emailVerified"));
        }
      } else {
        // User landed here after signup, show pending state
        setStatus("pending");
        // Try to get the email from session or URL params
        const email = searchParams.get("email");
        if (email) {
          setUserEmail(email);
        } else {
          // Check if there's a session with email
          const { data: { session } } = await supabase.auth.getSession();
          if (session?.user?.email) {
            setUserEmail(session.user.email);
          }
        }
      }
    };

    handleEmailVerification();
  }, [searchParams, t]);

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-md">
          <Card className="bg-card border-border text-center">
            <CardHeader>
              <div className="mx-auto mb-4">
                {status === "loading" && (
                  <Loader2 className="h-16 w-16 text-primary animate-spin" />
                )}
                {status === "success" && (
                  <div className="h-16 w-16 rounded-full bg-green-500/20 flex items-center justify-center mx-auto animate-in zoom-in duration-300">
                    <CheckCircle className="h-10 w-10 text-green-500" />
                  </div>
                )}
                {status === "error" && (
                  <div className="h-16 w-16 rounded-full bg-destructive/20 flex items-center justify-center mx-auto animate-in zoom-in duration-300">
                    <XCircle className="h-10 w-10 text-destructive" />
                  </div>
                )}
                {status === "pending" && (
                  <div className="h-16 w-16 rounded-full bg-primary/20 flex items-center justify-center mx-auto animate-in zoom-in duration-300">
                    <Mail className="h-10 w-10 text-primary" />
                  </div>
                )}
              </div>
              <CardTitle className="text-2xl text-foreground">
                {status === "loading" && t("auth.verifyingEmail")}
                {status === "success" && t("auth.emailVerified")}
                {status === "error" && t("auth.verificationFailed")}
                {status === "pending" && t("auth.checkYourEmail")}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-muted-foreground">
                {status === "loading" && t("auth.pleaseWait")}
                {status === "success" && t("auth.emailVerifiedDesc")}
                {status === "error" && message}
                {status === "pending" && t("auth.verificationEmailSent")}
              </p>

              {status === "success" && (
                <Button
                  onClick={() => navigate("/")}
                  className="w-full shadow-accent-glow animate-in fade-in slide-in-from-bottom-2 duration-300"
                >
                  {t("auth.continueToApp")}
                </Button>
              )}

              {status === "error" && (
                <Button
                  onClick={() => navigate("/login")}
                  variant="outline"
                  className="w-full animate-in fade-in slide-in-from-bottom-2 duration-300"
                >
                  {t("auth.backToLogin")}
                </Button>
              )}

              {status === "pending" && (
                <div className="space-y-3 animate-in fade-in slide-in-from-bottom-2 duration-300">
                  <p className="text-sm text-muted-foreground">
                    {t("auth.didntReceiveEmail")}
                  </p>
                  <Button
                    onClick={handleResendEmail}
                    disabled={isResending || !userEmail}
                    className="w-full"
                  >
                    {isResending ? (
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    ) : (
                      <RefreshCw className="h-4 w-4 mr-2" />
                    )}
                    {t("auth.resendVerificationEmail")}
                  </Button>
                  <Button
                    onClick={() => navigate("/login")}
                    variant="outline"
                    className="w-full"
                  >
                    {t("auth.backToLogin")}
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default VerifyEmail;
