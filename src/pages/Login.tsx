import { useState, useEffect } from "react";
import { useConnectAccount } from "@/hooks/useUserProfile";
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
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { verificationRedirectUrl } from "@/lib/emailVerification";

const Login = () => {
  const { t } = useTranslation();
  useConnectAccount();

  // Validation schemas (messages localized)
  const emailSchema = z.string()
    .trim()
    .email({ message: t("authPages.login.validation.emailInvalid") })
    .max(254, { message: t("authPages.login.validation.emailMaxLength") });

  const passwordSchema = z.string()
    .min(6, { message: t("authPages.login.validation.passwordMinLength") })
    .max(72, { message: t("authPages.login.validation.passwordMaxLength") });

  const nameSchema = z.string()
    .trim()
    .min(1, { message: t("authPages.login.validation.nameRequired") })
    .max(100, { message: t("authPages.login.validation.nameMaxLength") });

  const usernameSchema = z.string()
    .trim()
    .min(3, { message: t("authPages.login.validation.usernameMinLength") })
    .max(30, { message: t("authPages.login.validation.usernameMaxLength") })
    .regex(/^[a-zA-Z0-9_.-]+$/, { message: t("authPages.login.validation.usernameInvalidChars") });
  const { toast } = useToast();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  
  // Form state
  const [loginIdentifier, setLoginIdentifier] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [signupName, setSignupName] = useState("");
  const [signupUsername, setSignupUsername] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [resetEmail, setResetEmail] = useState("");
  
  // UX state
  const [rememberMe, setRememberMe] = useState(false);
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showSignupPassword, setShowSignupPassword] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  // Check if already authenticated
  useEffect(() => {
    const checkSession = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        navigate("/");
      }
    };
    checkSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (session) {
        navigate("/");
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const identifier = loginIdentifier.trim();
    if (!identifier) {
      toast({
        title: t("auth.invalidEmail"),
        description: t("auth.enterEmailOrUsername"),
        variant: "destructive",
      });
      return;
    }

    const passwordResult = passwordSchema.safeParse(loginPassword);
    if (!passwordResult.success) {
      toast({
        title: t("auth.invalidPassword"),
        description: passwordResult.error.issues[0]?.message,
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    
    // Determine if identifier is an email or username
    const loginEmail = identifier;
    const isEmail = identifier.includes("@");
    
    sessionStorage.setItem("valorform_session_active", "true");
    if (rememberMe) localStorage.setItem("valorform_remember_me", "true");
    else localStorage.removeItem("valorform_remember_me");

    let signInError: { message: string } | null = null;

    if (!isEmail) {
      // Username sign-in is checked on the server, which never reveals the
      // account's email address to the browser.
      const { data, error } = await supabase.functions.invoke("login-with-username", {
        body: { username: identifier.trim(), password: loginPassword },
      });
      const tokens = data as { access_token?: string; refresh_token?: string } | null;
      if (error || !tokens?.access_token || !tokens?.refresh_token) {
        let code = "";
        try {
          const ctx = (error as { context?: Response } | null)?.context;
          if (ctx) code = ((await ctx.clone().json()) as { error?: string })?.error ?? "";
        } catch { /* ignore */ }
        signInError = { message: code === "email_not_confirmed" ? "Email not confirmed" : "Invalid login credentials" };
      } else {
        const { error: sessionError } = await supabase.auth.setSession({
          access_token: tokens.access_token,
          refresh_token: tokens.refresh_token,
        });
        if (sessionError) signInError = { message: sessionError.message };
      }
    }

    // Configure session persistence based on "Remember me"
    if (!rememberMe) {
      // When not remembered, we'll sign in normally but clear on tab close
      // by using sessionStorage approach after login
    }

    if (isEmail) {
      const { error: pwError } = await supabase.auth.signInWithPassword({
        email: loginEmail,
        password: loginPassword,
      });
      if (pwError) signInError = { message: pwError.message };
    }
    const error = signInError;

    if (error) {
      toast({
        title: t("auth.loginFailed"),
        description: error.message === "Invalid login credentials" 
          ? t("auth.invalidCredentials")
          : error.message === "Email not confirmed"
          ? t("auth.emailNotConfirmed")
          : error.message,
        variant: "destructive",
      });
      setIsLoading(false);
      return;
    }

    // Store remember me preference
    if (rememberMe) {
      localStorage.setItem("valorform_remember_me", "true");
    } else {
      localStorage.removeItem("valorform_remember_me");
      // Mark session as "forget on close"
      sessionStorage.setItem("valorform_session_active", "true");
    }

    toast({
      title: t("auth.loginSuccess"),
      description: t("auth.welcomeBackMsg"),
    });
    setIsLoading(false);
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const nameResult = nameSchema.safeParse(signupName);
    if (!nameResult.success) {
      toast({
        title: t("auth.invalidName"),
        description: nameResult.error.issues[0]?.message,
        variant: "destructive",
      });
      return;
    }

    const usernameResult = usernameSchema.safeParse(signupUsername);
    if (!usernameResult.success) {
      toast({
        title: t("auth.invalidUsername"),
        description: usernameResult.error.issues[0]?.message,
        variant: "destructive",
      });
      return;
    }

    const emailResult = emailSchema.safeParse(signupEmail);
    if (!emailResult.success) {
      toast({
        title: t("auth.invalidEmail"),
        description: emailResult.error.issues[0]?.message,
        variant: "destructive",
      });
      return;
    }

    const passwordResult = passwordSchema.safeParse(signupPassword);
    if (!passwordResult.success) {
      toast({
        title: t("auth.invalidPassword"),
        description: passwordResult.error.issues[0]?.message,
        variant: "destructive",
      });
      return;
    }

    // Check if username is already taken
    const { data: existingUser } = await supabase
      .from("profiles")
      .select("username")
      .eq("username", usernameResult.data)
      .maybeSingle();

    if (existingUser) {
      toast({
        title: t("auth.usernameTaken"),
        description: t("auth.usernameTakenDesc"),
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    
    const redirectUrl = verificationRedirectUrl();

    const { error } = await supabase.auth.signUp({
      email: emailResult.data,
      password: signupPassword,
      options: {
        emailRedirectTo: redirectUrl,
        data: {
          full_name: nameResult.data,
          username: usernameResult.data,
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

    navigate(`/verify-email?email=${encodeURIComponent(emailResult.data)}`);
    setIsLoading(false);
  };

  const handleGoogleSignIn = async () => {
    setIsGoogleLoading(true);
    
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/`,
      },
    });

    if (error) {
      toast({
        title: t("auth.loginFailed"),
        description: error.message,
        variant: "destructive",
      });
      setIsGoogleLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const emailResult = emailSchema.safeParse(resetEmail);
    if (!emailResult.success) {
      toast({
        title: t("auth.invalidEmail"),
        description: emailResult.error.issues[0]?.message,
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    
    const { error } = await supabase.auth.resetPasswordForEmail(emailResult.data, {
      redirectTo: `${window.location.origin}/reset-password`,
    });

    if (error) {
      toast({
        title: t("authPages.login.genericErrorTitle"),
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
      <main id="main-content">
      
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
                        <label htmlFor="login-identifier" className="block text-sm font-medium text-foreground mb-2">{t("auth.emailOrUsername")}</label>
                        <Input 
                          id="login-identifier"
                          type="text" 
                          placeholder={t("auth.emailOrUsernamePlaceholder")}
                          required 
                          className="bg-background border-border"
                          value={loginIdentifier}
                          onChange={(e) => setLoginIdentifier(e.target.value)}
                          maxLength={254}
                        />
                      </div>
                      <div>
                        <label htmlFor="login-password" className="block text-sm font-medium text-foreground mb-2">{t("auth.password")}</label>
                        <div className="relative">
                          <Input 
                            id="login-password"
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

                      <div className="relative my-4">
                        <Separator />
                        <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-card px-2 text-xs text-muted-foreground">
                          {t("auth.orContinueWith")}
                        </span>
                      </div>

                      <Button
                        type="button"
                        variant="outline"
                        className="w-full"
                        onClick={handleGoogleSignIn}
                        disabled={isGoogleLoading}
                      >
                        {isGoogleLoading ? (
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        ) : (
                          <svg className="h-4 w-4 mr-2" viewBox="0 0 24 24">
                            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                          </svg>
                        )}
                        {t("auth.continueWithGoogle")}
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
                          placeholder={t("auth.namePlaceholder")}
                          className="bg-background border-border"
                          value={signupName}
                          onChange={(e) => setSignupName(e.target.value)}
                          maxLength={100}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-foreground mb-2">{t("auth.username")}</label>
                        <Input 
                          required 
                          placeholder={t("auth.usernamePlaceholder")}
                          className="bg-background border-border"
                          value={signupUsername}
                          onChange={(e) => setSignupUsername(e.target.value)}
                          maxLength={30}
                        />
                        <p className="text-xs text-muted-foreground mt-1">
                          {t("auth.usernameHelp")}
                        </p>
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

                      <div className="relative my-4">
                        <Separator />
                        <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-card px-2 text-xs text-muted-foreground">
                          {t("auth.orContinueWith")}
                        </span>
                      </div>

                      <Button
                        type="button"
                        variant="outline"
                        className="w-full"
                        onClick={handleGoogleSignIn}
                        disabled={isGoogleLoading}
                      >
                        {isGoogleLoading ? (
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        ) : (
                          <svg className="h-4 w-4 mr-2" viewBox="0 0 24 24">
                            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                          </svg>
                        )}
                        {t("auth.continueWithGoogle")}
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

      </main>
      <Footer />
    </div>
  );
};

export default Login;
