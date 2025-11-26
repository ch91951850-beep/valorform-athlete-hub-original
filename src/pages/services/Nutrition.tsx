import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Apple, Check } from "lucide-react";
import { Link } from "react-router-dom";

const Nutrition = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-4xl">
          {/* Icon */}
          <div className="flex justify-center mb-8">
            <div className="w-20 h-20 rounded-full bg-primary/20 flex items-center justify-center">
              <Apple className="w-10 h-10 text-primary" />
            </div>
          </div>

          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-5xl md:text-6xl font-bold mb-4 text-foreground">
              Nutrition Coaching
            </h1>
            <p className="text-xl text-muted-foreground">
              Personalized nutrition plans optimized for performance and recovery
            </p>
          </div>
          
          {/* What It Is */}
          <Card className="bg-card/50 border-border mb-6">
            <CardContent className="p-8">
              <h2 className="text-2xl font-bold mb-4 text-foreground">What It Is</h2>
              <p className="text-muted-foreground leading-relaxed">
                Personalized nutrition plans, including macro/micronutrient tracking, hydration strategies, and meal timing optimization tailored to your training schedule and goals.
              </p>
            </CardContent>
          </Card>

          {/* Benefits in Sport */}
          <Card className="bg-card/50 border-border mb-6">
            <CardContent className="p-8">
              <h2 className="text-2xl font-bold mb-4 text-foreground">Benefits in Sport</h2>
              <p className="text-muted-foreground leading-relaxed">
                Optimizes energy levels, accelerates recovery, and improves body composition. Proper nutrition ensures you have the fuel needed for high-intensity training and competition while supporting muscle repair and adaptation.
              </p>
            </CardContent>
          </Card>

          {/* Performance Impact */}
          <Card className="bg-card/50 border-border mb-6">
            <CardContent className="p-8">
              <h2 className="text-2xl font-bold mb-4 text-foreground">Performance Impact</h2>
              <p className="text-muted-foreground leading-relaxed mb-6">
                Sustained energy during games, faster recovery between sessions, and maximized training adaptations. Proper nutrition can mean the difference between hitting a wall mid-game and maintaining peak performance throughout.
              </p>
              
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-primary flex-shrink-0" />
                  <span className="text-foreground">Enhanced endurance and stamina</span>
                </div>
                <div className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-primary flex-shrink-0" />
                  <span className="text-foreground">Improved body composition and weight management</span>
                </div>
                <div className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-primary flex-shrink-0" />
                  <span className="text-foreground">Faster recovery and reduced muscle soreness</span>
                </div>
                <div className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-primary flex-shrink-0" />
                  <span className="text-foreground">Better focus and mental clarity</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Select Your Plan */}
          <div className="mb-6">
            <h2 className="text-3xl font-bold text-center mb-8 text-foreground">Select Your Plan</h2>
            
            <div className="grid md:grid-cols-3 gap-6">
              {/* 1-Pack */}
              <Card className="bg-card/50 border-border hover:border-primary/50 transition-colors">
                <CardContent className="p-6">
                  <h3 className="text-2xl font-bold mb-2 text-foreground">1-Pack</h3>
                  <div className="inline-block bg-primary/20 text-primary px-3 py-1 rounded-full text-sm font-semibold mb-4">
                    Nutrition Only
                  </div>
                  <p className="text-muted-foreground mb-6">Nutrition coaching and meal planning</p>
                  
                  <div className="space-y-2 mb-6">
                    <div className="flex justify-between">
                      <span className="text-foreground">1 Month</span>
                      <span className="text-primary font-bold">£30</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-foreground">3 Months</span>
                      <span className="text-primary font-bold">£80</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-foreground">6 Months</span>
                      <span className="text-primary font-bold">£150</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-foreground">12 Months</span>
                      <span className="text-primary font-bold">£280</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* 2-Pack */}
              <Card className="bg-card border-primary border-2 relative">
                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                  <div className="bg-primary text-primary-foreground px-4 py-1 rounded-full text-sm font-semibold">
                    Most Popular
                  </div>
                </div>
                <CardContent className="p-6">
                  <h3 className="text-2xl font-bold mb-2 text-foreground">2-Pack</h3>
                  <div className="inline-block bg-primary/20 text-primary px-3 py-1 rounded-full text-sm font-semibold mb-4">
                    Most Popular
                  </div>
                  <p className="text-muted-foreground mb-6">Nutrition + Training or Psychology</p>
                  
                  <div className="space-y-2 mb-6">
                    <div className="flex justify-between">
                      <span className="text-foreground">1 Month</span>
                      <span className="text-primary font-bold">£51</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-foreground">3 Months</span>
                      <span className="text-primary font-bold">£136</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-foreground">6 Months</span>
                      <span className="text-primary font-bold">£255</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-foreground">12 Months</span>
                      <span className="text-primary font-bold">£476</span>
                    </div>
                  </div>
                  
                  <Button 
                    asChild
                    className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                  >
                    <Link to="/categories/normal-people">Select</Link>
                  </Button>
                </CardContent>
              </Card>

              {/* 3-Pack */}
              <Card className="bg-card/50 border-border hover:border-primary/50 transition-colors">
                <CardContent className="p-6">
                  <h3 className="text-2xl font-bold mb-2 text-foreground">3-Pack</h3>
                  <div className="inline-block bg-primary/20 text-primary px-3 py-1 rounded-full text-sm font-semibold mb-4">
                    Complete Package
                  </div>
                  <p className="text-muted-foreground mb-6">Training + Nutrition + Psychology</p>
                  
                  <div className="space-y-2 mb-6">
                    <div className="flex justify-between">
                      <span className="text-foreground">1 Month</span>
                      <span className="text-primary font-bold">£67.5</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-foreground">3 Months</span>
                      <span className="text-primary font-bold">£180</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-foreground">6 Months</span>
                      <span className="text-primary font-bold">£300</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-foreground">12 Months</span>
                      <span className="text-primary font-bold">£560</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* CTA */}
          <Card className="bg-card/50 border-border">
            <CardContent className="p-6 text-center">
              <p className="text-muted-foreground">
                Not sure which plan is right for you?{" "}
                <Link to="/" className="text-primary hover:underline font-semibold">
                  Take our questionnaire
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

export default Nutrition;
