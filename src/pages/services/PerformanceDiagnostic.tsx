import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { TrendingUp, Check } from "lucide-react";
import { Link } from "react-router-dom";

const PerformanceDiagnostic = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-4xl">
          {/* Icon */}
          <div className="flex justify-center mb-8">
            <div className="w-20 h-20 rounded-full bg-primary/20 flex items-center justify-center">
              <TrendingUp className="w-10 h-10 text-primary" />
            </div>
          </div>

          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-5xl md:text-6xl font-bold mb-4 text-foreground">
              Performance Diagnostic
            </h1>
            <p className="text-xl text-muted-foreground">
              Sport-specific conditioning for maximum athletic output
            </p>
          </div>
          
          {/* What It Is */}
          <Card className="bg-card/50 border-border mb-6">
            <CardContent className="p-8">
              <h2 className="text-2xl font-bold mb-4 text-foreground">What It Is</h2>
              <p className="text-muted-foreground leading-relaxed">
                Sport-specific conditioning including speed, agility, power, and endurance sessions. Comprehensive performance training designed to develop all physical capabilities needed for competitive success in your sport.
              </p>
            </CardContent>
          </Card>

          {/* Benefits in Sport */}
          <Card className="bg-card/50 border-border mb-6">
            <CardContent className="p-8">
              <h2 className="text-2xl font-bold mb-4 text-foreground">Benefits in Sport</h2>
              <p className="text-muted-foreground leading-relaxed">
                Develops physical capabilities needed for competitive performance across all aspects of your sport. Systematic training ensures balanced development of speed, power, agility, and endurance.
              </p>
            </CardContent>
          </Card>

          {/* Performance Impact */}
          <Card className="bg-card/50 border-border mb-6">
            <CardContent className="p-8">
              <h2 className="text-2xl font-bold mb-4 text-foreground">Performance Impact</h2>
              <p className="text-muted-foreground leading-relaxed mb-6">
                Increases acceleration, top speed, endurance, and overall athletic output. Athletes see measurable improvements in all performance markers that translate directly to better results in competition.
              </p>
              
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-primary flex-shrink-0" />
                  <span className="text-foreground">Improved acceleration and speed</span>
                </div>
                <div className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-primary flex-shrink-0" />
                  <span className="text-foreground">Enhanced agility and change of direction</span>
                </div>
                <div className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-primary flex-shrink-0" />
                  <span className="text-foreground">Greater explosive power</span>
                </div>
                <div className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-primary flex-shrink-0" />
                  <span className="text-foreground">Superior endurance and work capacity</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Pricing */}
          <Card className="bg-card border-primary/50 border-2 mb-6">
            <CardContent className="p-8">
              <h2 className="text-2xl font-bold mb-6 text-foreground">Pricing</h2>
              
              <div className="bg-background/50 rounded-lg p-6 mb-6">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="text-xl font-semibold text-foreground mb-1">Performance Training Session</h3>
                    <p className="text-muted-foreground">Sport-specific conditioning</p>
                  </div>
                  <div className="text-right">
                    <p className="text-4xl font-bold text-primary">£25</p>
                    <p className="text-sm text-muted-foreground">per session</p>
                  </div>
                </div>
              </div>

              <div className="mb-6">
                <h3 className="text-lg font-semibold text-foreground mb-2">Monthly Programs</h3>
                <p className="text-muted-foreground mb-4">Get the best value with our comprehensive monthly programs</p>
                
                <Button 
                  asChild
                  className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                  size="lg"
                >
                  <Link to="/categories/elite-athletes">Elite Athlete Plans</Link>
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* CTA */}
          <Card className="bg-card/50 border-border">
            <CardContent className="p-6 text-center">
              <p className="text-muted-foreground">
                Ready to maximize your performance?{" "}
                <Link to="/" className="text-primary hover:underline font-semibold">
                  Get started now
                </Link>
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      <ScrollToTop />
      <Footer />
    </div>
  );
};

export default PerformanceDiagnostic;
