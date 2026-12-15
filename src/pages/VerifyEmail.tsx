import { useEffect, useState, useRef } from "react";
import { useConnectAccount } from "@/hooks/useUserProfile";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useTranslation } from "react-i18next";
import { useNavigate, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { CheckCircle, XCircle, Loader2, Mail, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { completeEmailVerification, initialAuthUrl, verificationRedirectUrl } from "@/lib/emailVerification";

const VerifyEmail = () => {
  const { t } = useTranslation();
  useConnectAccount();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState<"loading" | "success" | "error" | "pending">("loading");
  const [message, setMessage] = useState("");
  const [isResending, setIsResending] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const verification = useRef<ReturnType<typeof completeEmailVerification> | null>(null);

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
          emailRedirectTo: verificationRedirectUrl(),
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
    let active = true;
    const email = searchParams.get("email");
    if (email) setUserEmail(email);
    // Keep a single exchange across re-renders (and Strict Mode effects).
    verification.current ??= completeEmailVerification(supabase.auth, initialAuthUrl);
    verification.current.then((result) => {
      if (!active) return;
      setStatus(result.status);
      setMessage(result.message || t("auth.verificationFailed"));
      if (result.status === "success") {
        // The verification link already established the authenticated session.
        // Strip one-use credentials and open the member area automatically.
        navigate("/dashboard", { replace: true });
      }
    }).catch(() => {
      if (active) {
        setStatus("error");
        setMessage(t("auth.verificationFailed"));
      }
    });
    return () => { active = false; };
  }, [searchParams, t, navigate]);

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <main id="main-content">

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

      </main>
      <Footer />
    </div>
  );
};

export default VerifyEmail;
