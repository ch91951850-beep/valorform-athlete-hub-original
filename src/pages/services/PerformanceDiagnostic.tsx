import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useCart } from "@/contexts/CartContext";
import { useToast } from "@/hooks/use-toast";
import performanceImage from "@/assets/services/performance-diagnostic.jpg";

const PerformanceDiagnostic = () => {
  const { addItem } = useCart();
  const { toast } = useToast();

  const handleAddToCart = () => {
    addItem({
      id: "performance-training-single",
      name: "Performance Training",
      price: "£25",
      duration: "Single Session",
      category: "service",
    });
    toast({
      title: "Added to cart!",
      description: "Performance Training has been added to your cart.",
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <h1 className="text-5xl md:text-6xl font-bold mb-6 text-foreground">
            Performance Diagnostic
          </h1>
          
          <img 
            src={performanceImage} 
            alt="Performance Diagnostic" 
            className="w-full h-64 object-cover rounded-lg mb-8 shadow-lg"
          />
          
          <Card className="bg-card border-border mb-8">
            <CardContent className="p-8">
              <h2 className="text-2xl font-bold mb-4 text-primary">What is it?</h2>
              <p className="text-muted-foreground mb-6 leading-relaxed">
                Scientific testing.
              </p>
              
              <h2 className="text-2xl font-bold mb-4 text-primary">Why is it important?</h2>
              <p className="text-muted-foreground mb-6 leading-relaxed">
                Comprehensive diagnostics provide objective data about your current capabilities, strengths, weaknesses, and physiological characteristics. This removes guesswork from program design.
              </p>
              
              <h2 className="text-2xl font-bold mb-4 text-primary">What is it for?</h2>
              <p className="text-muted-foreground leading-relaxed">
                Performance diagnostics create the baseline for individualized training programs and allow precise tracking of improvements over time.
              </p>
            </CardContent>
          </Card>

          <Card className="bg-card border-border mb-8">
            <CardContent className="p-8">
              <h2 className="text-2xl font-bold mb-4 text-primary">Pricing</h2>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-muted-foreground mb-2">Performance Training Session</p>
                  <p className="text-sm text-muted-foreground">Individual speed/power/agility training</p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-4xl font-bold text-primary">£25</span>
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

export default PerformanceDiagnostic;
