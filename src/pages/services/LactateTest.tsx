import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useCart } from "@/contexts/CartContext";
import { useToast } from "@/hooks/use-toast";
import lactateImage from "@/assets/services/lactate-test.jpg";

const LactateTest = () => {
  const { addItem } = useCart();
  const { toast } = useToast();

  const handleAddToCart = () => {
    addItem({
      id: "lactate-test-single",
      name: "Lactate Test",
      price: "£50",
      duration: "Single Session",
      category: "service",
    });
    toast({
      title: "Added to cart!",
      description: "Lactate Test has been added to your cart.",
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <h1 className="text-5xl md:text-6xl font-bold mb-6 text-foreground">
            Lactate Test
          </h1>
          
          <img 
            src={lactateImage} 
            alt="Lactate Test" 
            className="w-full h-64 object-cover rounded-lg mb-8 shadow-lg"
          />
          
          <Card className="bg-card border-border mb-8">
            <CardContent className="p-8">
              <h2 className="text-2xl font-bold mb-4 text-primary">What is it?</h2>
              <p className="text-muted-foreground mb-6 leading-relaxed">
                Measures anaerobic threshold.
              </p>
              
              <h2 className="text-2xl font-bold mb-4 text-primary">Why is it important?</h2>
              <p className="text-muted-foreground mb-6 leading-relaxed">
                The lactate test identifies the intensity at which your body begins to accumulate lactate faster than it can clear it. This threshold is crucial for designing effective endurance training zones.
              </p>
              
              <h2 className="text-2xl font-bold mb-4 text-primary">What is it for?</h2>
              <p className="text-muted-foreground leading-relaxed">
                Use this data to train at the right intensities, improve your lactate threshold, and maximize endurance performance without overtraining.
              </p>
            </CardContent>
          </Card>

          <Card className="bg-card border-border mb-8">
            <CardContent className="p-8">
              <h2 className="text-2xl font-bold mb-4 text-primary">Pricing</h2>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-muted-foreground mb-2">Lactate Threshold Test</p>
                  <p className="text-sm text-muted-foreground">Professional anaerobic threshold measurement</p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-4xl font-bold text-primary">£50</span>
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

export default LactateTest;
