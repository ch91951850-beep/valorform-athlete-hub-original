import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useCart } from "@/contexts/CartContext";
import { useToast } from "@/hooks/use-toast";
import fatAnalysisImage from "@/assets/services/fat-analysis.jpg";

const FatAnalysis = () => {
  const { addItem } = useCart();
  const { toast } = useToast();

  const handleAddToCart = () => {
    addItem({
      id: "fat-analysis-single",
      name: "Fat Analysis",
      price: "£30",
      duration: "Single Session",
      category: "service",
    });
    toast({
      title: "Added to cart!",
      description: "Fat Analysis has been added to your cart.",
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <h1 className="text-5xl md:text-6xl font-bold mb-6 text-foreground">
            Fat Analysis
          </h1>
          
          <img 
            src={fatAnalysisImage} 
            alt="Fat Analysis" 
            className="w-full h-64 object-cover rounded-lg mb-8 shadow-lg"
          />
          
          <Card className="bg-card border-border mb-8">
            <CardContent className="p-8">
              <h2 className="text-2xl font-bold mb-4 text-primary">What is it?</h2>
              <p className="text-muted-foreground mb-6 leading-relaxed">
                Body fat % measurement to optimize speed/endurance.
              </p>
              
              <h2 className="text-2xl font-bold mb-4 text-primary">Why is it important?</h2>
              <p className="text-muted-foreground mb-6 leading-relaxed">
                Understanding your body composition helps tailor training and nutrition strategies for optimal athletic performance. Excess fat can impact speed and endurance, while insufficient fat can compromise health and recovery.
              </p>
              
              <h2 className="text-2xl font-bold mb-4 text-primary">What is it for?</h2>
              <p className="text-muted-foreground leading-relaxed">
                This analysis provides precise data to guide your training and nutrition decisions, helping you achieve the ideal body composition for your sport and performance goals.
              </p>
            </CardContent>
          </Card>

          <Card className="bg-card border-border mb-8">
            <CardContent className="p-8">
              <h2 className="text-2xl font-bold mb-4 text-primary">Pricing</h2>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-muted-foreground mb-2">Body Fat % Analysis</p>
                  <p className="text-sm text-muted-foreground">Professional body composition measurement</p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-4xl font-bold text-primary">£30</span>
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

export default FatAnalysis;
