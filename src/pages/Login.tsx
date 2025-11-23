import { useState } from "react";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";

const Login = () => {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent, type: "login" | "signup") => {
    e.preventDefault();
    setIsLoading(true);
    
    // Simulate API call
    setTimeout(() => {
      toast({
        title: type === "login" ? "Login successful!" : "Account created!",
        description: type === "login" ? "Welcome back!" : "Check your email to verify your account.",
      });
      setIsLoading(false);
    }, 1000);
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    setTimeout(() => {
      toast({
        title: "Password reset email sent!",
        description: "Please check your email for instructions to reset your password.",
      });
      setIsLoading(false);
      setShowForgotPassword(false);
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-md">
          {!showForgotPassword ? (
            <Tabs defaultValue="login" className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-8">
                <TabsTrigger value="login">Login</TabsTrigger>
                <TabsTrigger value="signup">Sign Up</TabsTrigger>
              </TabsList>

              <TabsContent value="login">
                <Card className="bg-card border-border">
                  <CardHeader>
                    <CardTitle className="text-2xl text-foreground">Welcome Back</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={(e) => handleSubmit(e, "login")} className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-foreground mb-2">Email</label>
                        <Input type="email" required className="bg-background border-border" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-foreground mb-2">Password</label>
                        <Input type="password" required className="bg-background border-border" />
                      </div>
                      <Button type="submit" className="w-full shadow-accent-glow" disabled={isLoading}>
                        {isLoading ? "Logging in..." : "Login"}
                      </Button>
                      <Button 
                        type="button" 
                        variant="link" 
                        className="w-full text-primary"
                        onClick={() => setShowForgotPassword(true)}
                      >
                        Forgot Password?
                      </Button>
                    </form>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="signup">
                <Card className="bg-card border-border">
                  <CardHeader>
                    <CardTitle className="text-2xl text-foreground">Create Account</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={(e) => handleSubmit(e, "signup")} className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-foreground mb-2">Name</label>
                        <Input required className="bg-background border-border" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-foreground mb-2">Email</label>
                        <Input type="email" required className="bg-background border-border" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-foreground mb-2">Password</label>
                        <Input type="password" required className="bg-background border-border" />
                      </div>
                      <Button type="submit" className="w-full shadow-accent-glow" disabled={isLoading}>
                        {isLoading ? "Creating account..." : "Sign Up"}
                      </Button>
                    </form>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          ) : (
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-2xl text-foreground">Reset Password</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleForgotPassword} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">Email</label>
                    <Input type="email" required className="bg-background border-border" />
                  </div>
                  <Button type="submit" className="w-full shadow-accent-glow" disabled={isLoading}>
                    {isLoading ? "Sending..." : "Send Reset Link"}
                  </Button>
                  <Button 
                    type="button" 
                    variant="outline" 
                    className="w-full"
                    onClick={() => setShowForgotPassword(false)}
                  >
                    Back to Login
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
