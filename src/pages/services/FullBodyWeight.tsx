import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Activity, Check } from "lucide-react";
import { Link } from "react-router-dom";

const FullBodyWeight = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-4xl">
          {/* Icon */}
          <div className="flex justify-center mb-8">
            <div className="w-20 h-20 rounded-full bg-primary/20 flex items-center justify-center">
              <Activity className="w-10 h-10 text-primary" />
            </div>
          </div>

          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-5xl md:text-6xl font-bold mb-4 text-foreground">
              Full Body Weight
            </h1>
            <p className="text-xl text-muted-foreground">
              Comprehensive body mass tracking and monitoring
            </p>
          </div>
          
          {/* What It Is */}
          <Card className="bg-card/50 border-border mb-6">
            <CardContent className="p-8">
              <h2 className="text-2xl font-bold mb-4 text-foreground">What It Is</h2>
              <p className="text-muted-foreground leading-relaxed">
                Measurement of total body mass, tracking changes over time to monitor your progress. Regular weight tracking provides essential data points to understand how your body is responding to training and nutrition.
              </p>
            </CardContent>
          </Card>

          {/* Benefits in Sport */}
          <Card className="bg-card/50 border-border mb-6">
            <CardContent className="p-8">
              <h2 className="text-2xl font-bold mb-4 text-foreground">Benefits in Sport</h2>
              <p className="text-muted-foreground leading-relaxed">
                Helps monitor growth, strength gains, and balance between muscle and fat. Regular weight measurements allow you to track trends and make informed adjustments to your training and nutrition programs.
              </p>
            </CardContent>
          </Card>

          {/* How It Helps Performance */}
          <Card className="bg-card/50 border-border mb-6">
            <CardContent className="p-8">
              <h2 className="text-2xl font-bold mb-4 text-foreground">How It Helps Performance</h2>
              <p className="text-muted-foreground leading-relaxed mb-6">
                Provides a baseline for adjusting training loads, nutrition, and conditioning programs. Understanding weight trends helps ensure you're progressing towards your goals and maintaining optimal performance weight for your sport.
              </p>
              
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-primary flex-shrink-0" />
                  <span className="text-foreground">Establish baseline measurements</span>
                </div>
                <div className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-primary flex-shrink-0" />
                  <span className="text-foreground">Track progress over time</span>
                </div>
                <div className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-primary flex-shrink-0" />
                  <span className="text-foreground">Adjust training loads safely</span>
                </div>
                <div className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-primary flex-shrink-0" />
                  <span className="text-foreground">Monitor recovery and adaptation</span>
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
                    <h3 className="text-xl font-semibold text-foreground mb-1">Body Weight Test</h3>
                    <p className="text-muted-foreground">Professional measurement and tracking</p>
                  </div>
                  <div className="text-right">
                    <p className="text-4xl font-bold text-primary">£20</p>
                    <p className="text-sm text-muted-foreground">per test</p>
                  </div>
                </div>
              </div>
              
              <Button 
                className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                size="lg"
              >
                Book Body Weight Test
              </Button>
            </CardContent>
          </Card>

          {/* CTA */}
          <Card className="bg-card/50 border-border">
            <CardContent className="p-6 text-center">
              <p className="text-muted-foreground">
                Want comprehensive tracking with coaching?{" "}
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

export default FullBodyWeight;
