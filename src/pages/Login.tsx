import { useState, useEffect } from "react";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";
import { z } from "zod";
import { useTranslation } from "react-i18next";
import { Eye, EyeOff } from "lucide-react";

// Validation schemas
const emailSchema = z.string()
  .trim()
  .email({ message: "Please enter a valid email address" })
  .max(254, { message: "Email must be less than 254 characters" });

const passwordSchema = z.string()
  .min(6, { message: "Password must be at least 6 characters" })
  .max(72, { message: "Password must be less than 72 characters" });

const nameSchema = z.string()
  .trim()
  .min(1, { message: "Name is required" })
  .max(100, { message: "Name must be less than 100 characters" });

const Login = () => {
  const { t } = useTranslation();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  
  // Form state
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [signupName, setSignupName] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [resetEmail, setResetEmail] = useState("");
  
  // UX state
  const [rememberMe, setRememberMe] = useState(false);
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showSignupPassword, setShowSignupPassword] = useState(false);

  // Check if already authenticated
  useEffect(() => {
    const checkSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        navigate("/");
      }
    };
    checkSession();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (session) {
        navigate("/");
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate inputs
    const emailResult = emailSchema.safeParse(loginEmail);
    if (!emailResult.success) {
      toast({
        title: t("auth.invalidEmail"),
        description: emailResult.error.errors[0]?.message,
        variant: "destructive",
      });
      return;
    }

    const passwordResult = passwordSchema.safeParse(loginPassword);
    if (!passwordResult.success) {
      toast({
        title: t("auth.invalidPassword"),
        description: passwordResult.error.errors[0]?.message,
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    
    const { error } = await supabase.auth.signInWithPassword({
      email: emailResult.data,
      password: loginPassword,
    });

    if (error) {
      toast({
        title: t("auth.loginFailed"),
        description: error.message === "Invalid login credentials" 
          ? t("auth.invalidCredentials")
          : error.message,
        variant: "destructive",
      });
      setIsLoading(false);
      return;
    }

    toast({
      title: t("auth.loginSuccess"),
      description: t("auth.welcomeBackMsg"),
    });
    setIsLoading(false);
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate inputs
    const nameResult = nameSchema.safeParse(signupName);
    if (!nameResult.success) {
      toast({
        title: t("auth.invalidName"),
        description: nameResult.error.errors[0]?.message,
        variant: "destructive",
      });
      return;
    }

    const emailResult = emailSchema.safeParse(signupEmail);
    if (!emailResult.success) {
      toast({
        title: t("auth.invalidEmail"),
        description: emailResult.error.errors[0]?.message,
        variant: "destructive",
      });
      return;
    }

    const passwordResult = passwordSchema.safeParse(signupPassword);
    if (!passwordResult.success) {
      toast({
        title: t("auth.invalidPassword"),
        description: passwordResult.error.errors[0]?.message,
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    
    const redirectUrl = `${window.location.origin}/`;

    const { error } = await supabase.auth.signUp({
      email: emailResult.data,
      password: signupPassword,
      options: {
        emailRedirectTo: redirectUrl,
        data: {
          name: nameResult.data,
        },
      },
    });

    if (error) {
      let errorMessage = error.message;
      if (error.message.includes("already registered")) {
        errorMessage = t("auth.emailExists");
      }
      toast({
        title: t("auth.signupFailed"),
        description: errorMessage,
        variant: "destructive",
      });
      setIsLoading(false);
      return;
    }

    toast({
      title: t("auth.accountCreated"),
      description: t("auth.checkEmail"),
    });
    setIsLoading(false);
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const emailResult = emailSchema.safeParse(resetEmail);
    if (!emailResult.success) {
      toast({
        title: t("auth.invalidEmail"),
        description: emailResult.error.errors[0]?.message,
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    
    const { error } = await supabase.auth.resetPasswordForEmail(emailResult.data, {
      redirectTo: `${window.location.origin}/login`,
    });

    if (error) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
      setIsLoading(false);
      return;
    }

    toast({
      title: t("auth.resetEmailSent"),
      description: t("auth.checkEmailReset"),
    });
    setIsLoading(false);
    setShowForgotPassword(false);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-md">
          {!showForgotPassword ? (
            <Tabs defaultValue="login" className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-8">
                <TabsTrigger value="login">{t("auth.login")}</TabsTrigger>
                <TabsTrigger value="signup">{t("auth.signUp")}</TabsTrigger>
              </TabsList>

              <TabsContent value="login">
                <Card className="bg-card border-border">
                  <CardHeader>
                    <CardTitle className="text-2xl text-foreground">{t("auth.welcomeBack")}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={handleLogin} className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-foreground mb-2">{t("auth.email")}</label>
                        <Input 
                          type="email" 
                          required 
                          className="bg-background border-border"
                          value={loginEmail}
                          onChange={(e) => setLoginEmail(e.target.value)}
                          maxLength={254}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-foreground mb-2">{t("auth.password")}</label>
                        <div className="relative">
                          <Input 
                            type={showLoginPassword ? "text" : "password"} 
                            required 
                            className="bg-background border-border pr-10"
                            value={loginPassword}
                            onChange={(e) => setLoginPassword(e.target.value)}
                            maxLength={72}
                          />
                          <button
                            type="button"
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                            onClick={() => setShowLoginPassword(!showLoginPassword)}
                            aria-label={showLoginPassword ? t("auth.hidePassword") : t("auth.showPassword")}
                          >
                            {showLoginPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </button>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Checkbox 
                          id="remember-me" 
                          checked={rememberMe}
                          onCheckedChange={(checked) => setRememberMe(checked as boolean)}
                        />
                        <label 
                          htmlFor="remember-me" 
                          className="text-sm text-muted-foreground cursor-pointer"
                        >
                          {t("auth.rememberMe")}
                        </label>
                      </div>
                      <Button type="submit" className="w-full shadow-accent-glow" disabled={isLoading}>
                        {isLoading ? t("auth.loggingIn") : t("auth.login")}
                      </Button>
                      <Button 
                        type="button" 
                        variant="link" 
                        className="w-full text-primary"
                        onClick={() => setShowForgotPassword(true)}
                      >
                        {t("auth.forgotPassword")}
                      </Button>
                    </form>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="signup">
                <Card className="bg-card border-border">
                  <CardHeader>
                    <CardTitle className="text-2xl text-foreground">{t("auth.createAccount")}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={handleSignup} className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-foreground mb-2">{t("auth.name")}</label>
                        <Input 
                          required 
                          className="bg-background border-border"
                          value={signupName}
                          onChange={(e) => setSignupName(e.target.value)}
                          maxLength={100}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-foreground mb-2">{t("auth.email")}</label>
                        <Input 
                          type="email" 
                          required 
                          className="bg-background border-border"
                          value={signupEmail}
                          onChange={(e) => setSignupEmail(e.target.value)}
                          maxLength={254}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-foreground mb-2">{t("auth.password")}</label>
                        <div className="relative">
                          <Input 
                            type={showSignupPassword ? "text" : "password"} 
                            required 
                            className="bg-background border-border pr-10"
                            value={signupPassword}
                            onChange={(e) => setSignupPassword(e.target.value)}
                            maxLength={72}
                          />
                          <button
                            type="button"
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                            onClick={() => setShowSignupPassword(!showSignupPassword)}
                            aria-label={showSignupPassword ? t("auth.hidePassword") : t("auth.showPassword")}
                          >
                            {showSignupPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </button>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                          {t("auth.passwordMinLength")}
                        </p>
                      </div>
                      <Button type="submit" className="w-full shadow-accent-glow" disabled={isLoading}>
                        {isLoading ? t("auth.creatingAccount") : t("auth.signUp")}
                      </Button>
                    </form>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          ) : (
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-2xl text-foreground">{t("auth.resetPassword")}</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleForgotPassword} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">{t("auth.email")}</label>
                    <Input 
                      type="email" 
                      required 
                      className="bg-background border-border"
                      value={resetEmail}
                      onChange={(e) => setResetEmail(e.target.value)}
                      maxLength={254}
                    />
                  </div>
                  <Button type="submit" className="w-full shadow-accent-glow" disabled={isLoading}>
                    {isLoading ? t("auth.sending") : t("auth.sendResetLink")}
                  </Button>
                  <Button 
                    type="button" 
                    variant="outline" 
                    className="w-full"
                    onClick={() => setShowForgotPassword(false)}
                  >
                    {t("auth.backToLogin")}
                  </Button>
                </form>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default Login;
