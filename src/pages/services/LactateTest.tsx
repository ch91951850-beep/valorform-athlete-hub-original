import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Target, TrendingUp, BarChart3, Droplet } from "lucide-react";
import lactateTestImage from "@/assets/services/lactate-test.jpg";
import { Link } from "react-router-dom";
import { useCart } from "@/contexts/CartContext";
import { useToast } from "@/hooks/use-toast";

const LactateTest = () => {
  const { addItem } = useCart();
  const { toast } = useToast();

  const handleAddToCart = () => {
    addItem({
      id: "lactate-test-single",
      name: "Lactate Threshold Test",
      price: "£50",
      duration: "Single Session",
      category: "service",
      quantity: 1,
      priceId: "price_1ShdfsCG0ladOQmHrZEtFxMt",
    });
    toast({
      title: "Added to cart!",
      description: "Lactate Threshold Test has been added to your cart.",
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <div className="flex items-center gap-4 mb-6">
            <Droplet className="h-12 w-12 text-primary" />
            <h1 className="text-5xl md:text-6xl font-bold text-foreground">
              Lactate Test
            </h1>
          </div>
          
          <img 
            src={lactateTestImage} 
            alt="Lactate Test - Anaerobic threshold testing" 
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
                  Assesses lactate levels in the blood during incremental exercise. This test measures when your body starts producing more lactate than it can clear, identifying your lactate threshold - a critical marker for endurance performance.
                </p>
              </div>
              
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <TrendingUp className="h-6 w-6 text-primary" />
                  <h2 className="text-2xl font-bold text-foreground">Benefits in Sport</h2>
                </div>
                <p className="text-muted-foreground leading-relaxed">
                  Determines anaerobic threshold and endurance capacity. Understanding your lactate threshold allows for precise training zone identification, ensuring you train at the right intensity for maximum improvement without overtraining.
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
                  Tailors conditioning intensity to maximize stamina, delay fatigue, and improve recovery during high-intensity matches. Athletes can train more effectively by working at precise intensities that push their threshold higher without causing excessive fatigue.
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
                    <h3 className="text-xl font-semibold text-foreground mb-1">Lactate Threshold Test</h3>
                    <p className="text-muted-foreground">Complete lactate profile with analysis</p>
                  </div>
                  <div className="text-right">
                    <p className="text-4xl font-bold text-primary">£50</p>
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
                Serious about performance?{" "}
                <Link to="/categories/elite-athletes" className="text-primary hover:underline font-semibold">
                  View Elite Athlete programs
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

export default LactateTest;