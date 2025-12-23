import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Target, TrendingUp, BarChart3, Zap } from "lucide-react";
import performanceDiagnosticImage from "@/assets/services/performance-diagnostic.jpg";
import { Link } from "react-router-dom";
import { useCart } from "@/contexts/CartContext";
import { useToast } from "@/hooks/use-toast";

const PerformanceDiagnostic = () => {
  const { addItem } = useCart();
  const { toast } = useToast();

  const handleAddToCart = () => {
    addItem({
      id: "performance-diagnostic-single",
      name: "Performance Diagnostic Session",
      price: "£25",
      duration: "Single Session",
      category: "service",
      quantity: 1,
      priceId: "price_1Shdg4CG0ladOQmHKhQ2iEPk",
    });
    toast({
      title: "Added to cart!",
      description: "Performance Diagnostic Session has been added to your cart.",
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <div className="flex items-center gap-4 mb-6">
            <Zap className="h-12 w-12 text-primary" />
            <h1 className="text-5xl md:text-6xl font-bold text-foreground">
              Performance Diagnostic
            </h1>
          </div>
          
          <img 
            src={performanceDiagnosticImage} 
            alt="Performance Diagnostic - Sport-specific testing" 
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
                  Sport-specific conditioning including speed, agility, power, and endurance sessions. Comprehensive performance training designed to develop all physical capabilities needed for competitive success in your sport.
                </p>
              </div>
              
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <TrendingUp className="h-6 w-6 text-primary" />
                  <h2 className="text-2xl font-bold text-foreground">Benefits in Sport</h2>
                </div>
                <p className="text-muted-foreground leading-relaxed">
                  Develops physical capabilities needed for competitive performance across all aspects of your sport. Systematic training ensures balanced development of speed, power, agility, and endurance.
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
                  Increases acceleration, top speed, endurance, and overall athletic output. Athletes see measurable improvements in all performance markers that translate directly to better results in competition.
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
                    <h3 className="text-xl font-semibold text-foreground mb-1">Performance Training Session</h3>
                    <p className="text-muted-foreground">Sport-specific conditioning</p>
                  </div>
                  <div className="text-right">
                    <p className="text-4xl font-bold text-primary">£25</p>
                    <p className="text-sm text-muted-foreground">per session</p>
                  </div>
                </div>
              </div>

              <Button 
                className="w-full bg-primary text-primary-foreground hover:bg-primary/90 mb-4"
                size="lg"
                onClick={handleAddToCart}
              >
                Add to Cart
              </Button>

              <div>
                <h3 className="text-lg font-semibold text-foreground mb-2">Monthly Programs</h3>
                <p className="text-muted-foreground mb-4">Get the best value with our comprehensive monthly programs</p>
                
                <Button 
                  asChild
                  variant="outline"
                  className="w-full"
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