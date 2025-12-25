import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Target, TrendingUp, BarChart3, Brain, ShoppingCart } from "lucide-react";
import psychologyImage from "@/assets/services/psychology.jpg";
import { Link } from "react-router-dom";
import { useCart } from "@/contexts/CartContext";
import { toast } from "sonner";
import { SERVICE_PRICES } from "@/lib/stripePrices";

const Psychology = () => {
  const { addItem } = useCart();

  const handleAddToCart = () => {
    const priceId = SERVICE_PRICES["psychology-session"];
    
    addItem({
      id: "psychology-session",
      name: "Psychology Session",
      price: "£40",
      duration: "Single Session",
      category: "service",
      quantity: 1,
      priceId,
    });
    toast.success("Psychology Session added to cart!");
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <div className="flex items-center gap-4 mb-6">
            <Brain className="h-12 w-12 text-primary" />
            <h1 className="text-5xl md:text-6xl font-bold text-foreground">
              Sports Psychology
            </h1>
          </div>
          
          <img 
            src={psychologyImage} 
            alt="Sports Psychology - Mental performance training" 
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
                  Mental training sessions focused on concentration, motivation, habit formation, and game mindset. Our sports psychology program helps athletes develop the mental tools needed to perform consistently under pressure.
                </p>
              </div>
              
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <TrendingUp className="h-6 w-6 text-primary" />
                  <h2 className="text-2xl font-bold text-foreground">Benefits in Sport</h2>
                </div>
                <p className="text-muted-foreground leading-relaxed">
                  Improves focus, reduces stress, and strengthens resilience under pressure. Mental training is often the difference between good athletes and great ones - it helps you stay composed in crucial moments and bounce back from setbacks.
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
                  Better decision-making, increased confidence, and consistency in training and matches. Athletes with strong mental skills maintain composure under pressure, recover quickly from mistakes, and perform at their best when it matters most.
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
                    <h3 className="text-xl font-semibold text-foreground mb-1">Single Psychology Session</h3>
                    <p className="text-muted-foreground">One-off mental training</p>
                  </div>
                  <div className="text-right flex items-center gap-4">
                    <div>
                      <p className="text-4xl font-bold text-primary">£40</p>
                      <p className="text-sm text-muted-foreground">per session</p>
                    </div>
                    <Button onClick={handleAddToCart} size="lg">
                      <ShoppingCart className="h-5 w-5 mr-2" />
                      Add to Cart
                    </Button>
                  </div>
                </div>
              </div>

              <div className="mb-6">
                <h3 className="text-lg font-semibold text-foreground mb-2">Monthly Programs</h3>
                <p className="text-muted-foreground mb-4">Include psychology coaching in your monthly plan for comprehensive development</p>
                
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
                Ready to strengthen your mental game?{" "}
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

export default Psychology;