import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useCart } from "@/contexts/CartContext";
import { useToast } from "@/hooks/use-toast";
import { Activity, TrendingUp, Target, BarChart3 } from "lucide-react";
import vo2MaxImage from "@/assets/services/vo2-max.jpg";

const VO2Max = () => {
  const { addItem } = useCart();
  const { toast } = useToast();

  const handleAddToCart = () => {
    addItem({
      id: "vo2max-test-single",
      name: "VO2 Max Test",
      price: "£60",
      duration: "Single Session",
      category: "service",
    });
    toast({
      title: "Added to cart!",
      description: "VO2 Max Test has been added to your cart.",
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <div className="flex items-center gap-4 mb-6">
            <div className="bg-primary/10 p-3 rounded-lg">
              <Activity className="h-8 w-8 text-primary" />
            </div>
            <h1 className="text-5xl md:text-6xl font-bold text-foreground">
              VO2 Max Testing
            </h1>
          </div>
          
          <img 
            src={vo2MaxImage} 
            alt="VO2 Max Testing - Cardiovascular fitness assessment" 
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
                  VO2 Max testing measures the maximum amount of oxygen your body can utilize during intense exercise. It's the gold standard assessment of cardiovascular fitness and aerobic capacity, providing a precise metric of your endurance potential.
                </p>
              </div>
              
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <TrendingUp className="h-6 w-6 text-primary" />
                  <h2 className="text-2xl font-bold text-foreground">Benefits in Sport</h2>
                </div>
                <p className="text-muted-foreground leading-relaxed">
                  Your VO2 Max is one of the strongest predictors of endurance performance and overall cardiovascular health. Understanding this metric allows us to identify your current fitness level, track improvements over time, and detect potential health risks. It's essential for optimizing training intensity and preventing overtraining.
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
                  With VO2 Max testing, we establish personalized training zones that ensure you're working at the right intensity for your goals. This data helps us track your cardiovascular improvements objectively, adjust your training load scientifically, and predict your performance potential in endurance activities. It takes the guesswork out of training and replaces it with precision.
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card border-border mb-8">
            <CardContent className="p-8">
              <h2 className="text-2xl font-bold mb-4 text-primary">Pricing</h2>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-muted-foreground mb-2">VO2 Max Test</p>
                  <p className="text-sm text-muted-foreground">Professional cardiovascular fitness assessment</p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-4xl font-bold text-primary">£60</span>
                  <Button onClick={handleAddToCart}>
                    Add to Cart
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <ScrollToTop />
      <Footer />
    </div>
  );
};

export default VO2Max;
