import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Target, TrendingUp, BarChart3, Weight } from "lucide-react";
import bodyWeightImage from "@/assets/services/body-weight.jpg";
import { Link } from "react-router-dom";
import { useCart } from "@/contexts/CartContext";
import { useToast } from "@/hooks/use-toast";

const FullBodyWeight = () => {
  const { addItem } = useCart();
  const { toast } = useToast();

  const handleAddToCart = () => {
    addItem({
      id: "body-weight-test-single",
      name: "Full Body Weight Test",
      price: "£20",
      duration: "Single Session",
      category: "service",
      quantity: 1,
      priceId: "price_1ShdfeCG0ladOQmHr8FMCfy7",
    });
    toast({
      title: "Added to cart!",
      description: "Full Body Weight Test has been added to your cart.",
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <div className="flex items-center gap-4 mb-6">
            <Weight className="h-12 w-12 text-primary" />
            <h1 className="text-5xl md:text-6xl font-bold text-foreground">
              Full Body Weight
            </h1>
          </div>
          
          <img 
            src={bodyWeightImage} 
            alt="Full Body Weight - Body mass tracking" 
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
                  Measurement of total body mass, tracking changes over time to monitor your progress. Regular weight tracking provides essential data points to understand how your body is responding to training and nutrition.
                </p>
              </div>
              
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <TrendingUp className="h-6 w-6 text-primary" />
                  <h2 className="text-2xl font-bold text-foreground">Benefits in Sport</h2>
                </div>
                <p className="text-muted-foreground leading-relaxed">
                  Helps monitor growth, strength gains, and balance between muscle and fat. Regular weight measurements allow you to track trends and make informed adjustments to your training and nutrition programs.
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
                  Provides a baseline for adjusting training loads, nutrition, and conditioning programs. Understanding weight trends helps ensure you're progressing towards your goals and maintaining optimal performance weight for your sport.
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
                onClick={handleAddToCart}
              >
                Add to Cart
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