import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Target, TrendingUp, BarChart3, Scale, ShoppingCart } from "lucide-react";
import fatAnalysisImage from "@/assets/services/fat-analysis.jpg";
import { Link } from "react-router-dom";
import { useCart } from "@/contexts/CartContext";
import { toast } from "sonner";

const FatAnalysis = () => {
  const { addItem } = useCart();

  const handleAddToCart = () => {
    addItem({
      id: "fat-analysis",
      name: "Fat Analysis Test",
      price: "£30",
      duration: "Single Session",
      category: "service",
      quantity: 1,
      priceId: "price_1ShdioCG0ladOQmHKJLUSfzv",
    });
    toast.success("Fat Analysis Test added to cart!");
  };
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <div className="flex items-center gap-4 mb-6">
            <Scale className="h-12 w-12 text-primary" />
            <h1 className="text-5xl md:text-6xl font-bold text-foreground">
              Fat Analysis
            </h1>
          </div>
          
          <img 
            src={fatAnalysisImage} 
            alt="Fat Analysis - Body composition testing" 
            className="w-full h-64 object-cover rounded-lg mb-8 shadow-lg"
          />
          
          <Card className="bg-card border-border mb-8">
            <CardContent className="p-8 space-y-8">
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <div className="bg-primary/10 p-2 rounded-lg">
                    <Target className="h-6 w-6 text-primary" />
                  </div>
                  <h2 className="text-2xl font-bold text-foreground">What It Is</h2>
                </div>
                <p className="text-muted-foreground leading-relaxed">
                  Measures body fat percentage and distribution, usually via bioelectrical impedance or skinfold measurements. This assessment provides detailed insights into your body composition beyond simple weight measurements.
                </p>
              </div>
              
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <TrendingUp className="h-6 w-6 text-primary" />
                  <h2 className="text-2xl font-bold text-foreground">Benefits in Sport</h2>
                </div>
                <p className="text-muted-foreground leading-relaxed">
                  Identifies excess fat that can slow speed, reduce endurance, and affect agility. Understanding your body composition helps track progress more accurately than weight alone and ensures you're building muscle while managing body fat optimally.
                </p>
              </div>
              
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <div className="bg-primary/10 p-2 rounded-lg">
                    <BarChart3 className="h-6 w-6 text-primary" />
                  </div>
                  <h2 className="text-2xl font-bold text-foreground">Performance Impact</h2>
                </div>
                <p className="text-muted-foreground leading-relaxed">
                  Optimizing body composition improves acceleration, agility, endurance, and overall energy efficiency on the field. Athletes with ideal body composition for their sport can move faster, jump higher, and sustain performance longer.
                </p>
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
                onClick={handleAddToCart}
              >
                <ShoppingCart className="mr-2 h-5 w-5" />
                Add to Cart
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
