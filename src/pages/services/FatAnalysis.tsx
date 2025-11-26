import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Scale, Check } from "lucide-react";
import { Link } from "react-router-dom";

const FatAnalysis = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-4xl">
          {/* Icon */}
          <div className="flex justify-center mb-8">
            <div className="w-20 h-20 rounded-full bg-primary/20 flex items-center justify-center">
              <Scale className="w-10 h-10 text-primary" />
            </div>
          </div>

          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-5xl md:text-6xl font-bold mb-4 text-foreground">
              Fat Analysis
            </h1>
            <p className="text-xl text-muted-foreground">
              Body composition testing for performance optimization
            </p>
          </div>
          
          {/* What It Is */}
          <Card className="bg-card/50 border-border mb-6">
            <CardContent className="p-8">
              <h2 className="text-2xl font-bold mb-4 text-foreground">What It Is</h2>
              <p className="text-muted-foreground leading-relaxed">
                Measures body fat percentage and distribution, usually via bioelectrical impedance or skinfold measurements. This assessment provides detailed insights into your body composition beyond simple weight measurements.
              </p>
            </CardContent>
          </Card>

          {/* Benefits in Sport */}
          <Card className="bg-card/50 border-border mb-6">
            <CardContent className="p-8">
              <h2 className="text-2xl font-bold mb-4 text-foreground">Benefits in Sport</h2>
              <p className="text-muted-foreground leading-relaxed">
                Identifies excess fat that can slow speed, reduce endurance, and affect agility. Understanding your body composition helps track progress more accurately than weight alone and ensures you're building muscle while managing body fat optimally.
              </p>
            </CardContent>
          </Card>

          {/* How It Helps Performance */}
          <Card className="bg-card/50 border-border mb-6">
            <CardContent className="p-8">
              <h2 className="text-2xl font-bold mb-4 text-foreground">How It Helps Performance</h2>
              <p className="text-muted-foreground leading-relaxed mb-6">
                Optimizing body composition improves acceleration, agility, endurance, and overall energy efficiency on the field. Athletes with ideal body composition for their sport can move faster, jump higher, and sustain performance longer.
              </p>
              
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-primary flex-shrink-0" />
                  <span className="text-foreground">Track progress beyond the scale</span>
                </div>
                <div className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-primary flex-shrink-0" />
                  <span className="text-foreground">Optimize power-to-weight ratio</span>
                </div>
                <div className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-primary flex-shrink-0" />
                  <span className="text-foreground">Monitor muscle gain and fat loss separately</span>
                </div>
                <div className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-primary flex-shrink-0" />
                  <span className="text-foreground">Make data-driven nutrition adjustments</span>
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
                    <h3 className="text-xl font-semibold text-foreground mb-1">Fat Analysis Test</h3>
                    <p className="text-muted-foreground">Comprehensive body composition assessment</p>
                  </div>
                  <div className="text-right">
                    <p className="text-4xl font-bold text-primary">£30</p>
                    <p className="text-sm text-muted-foreground">per analysis</p>
                  </div>
                </div>
              </div>
              
              <Button 
                className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                size="lg"
              >
                Book Fat Analysis
              </Button>
            </CardContent>
          </Card>

          {/* CTA */}
          <Card className="bg-card/50 border-border">
            <CardContent className="p-6 text-center">
              <p className="text-muted-foreground">
                Want regular body composition tracking?{" "}
                <Link to="/view-plans" className="text-primary hover:underline font-semibold">
                  View our programs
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

export default FatAnalysis;
