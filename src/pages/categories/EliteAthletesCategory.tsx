import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { ContactForm } from "@/components/ContactForm";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Check } from "lucide-react";
import { useCart } from "@/contexts/CartContext";
import { useToast } from "@/hooks/use-toast";
import eliteImage1 from "@/assets/elite-athlete-1.jpg";
import eliteImage2 from "@/assets/elite-athlete-2.jpg";

const EliteAthletesCategory = () => {
  const { addItem } = useCart();
  const { toast } = useToast();

  const plans = [
    {
      name: "1-Pack (Choose One)",
      description: "Choose either Training, Nutrition, OR Psychology. Elite-level focus on one critical performance area. Includes 1 intensive session per week with detailed tracking.",
      prices: {
        "1 Month": "£45",
        "3 Months": "£120",
        "6 Months": "£225",
        "12 Months": "£420",
      },
      category: "elite" as const,
    },
    {
      name: "2-Pack (Choose Two)",
      description: "Select any two from Training, Nutrition, and Psychology. Comprehensive elite athlete development. Includes 1 intensive session per week for each selected area with performance analysis.",
      prices: {
        "1 Month": "£77",
        "3 Months": "£204",
        "6 Months": "£383",
        "12 Months": "£714",
      },
      category: "elite" as const,
    },
    {
      name: "3-Pack (All Three)",
      description: "Complete elite package: Training, Nutrition, AND Psychology. Maximum professional-level support. Includes 1 intensive session per week for all three areas with comprehensive performance monitoring.",
      prices: {
        "1 Month": "£101.25",
        "3 Months": "£270",
        "6 Months": "£450",
        "12 Months": "£840",
      },
      category: "elite" as const,
    },
  ];

  const handleAddToCart = (planName: string, duration: string, price: string) => {
    addItem({
      id: `elite-${planName}-${duration}`,
      name: `Elite Athlete - ${planName}`,
      price: price,
      duration: duration,
      category: "elite",
      packType: planName,
    });
    toast({
      title: "Added to cart!",
      description: `${planName} (${duration}) has been added to your cart.`,
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-6xl">
          <h1 className="text-5xl md:text-6xl font-bold mb-6 text-foreground">
            Elite Athletes
          </h1>
          
          <div className="grid md:grid-cols-2 gap-6 mb-8">
            <img src={eliteImage1} alt="Elite Athlete Training" className="w-full h-64 object-cover rounded-lg shadow-lg" />
            <img src={eliteImage2} alt="Elite Performance" className="w-full h-64 object-cover rounded-lg shadow-lg" />
          </div>
          
          <Card className="bg-card border-border mb-12">
            <CardContent className="p-8">
              <h2 className="text-2xl font-bold mb-4 text-primary">Who are you?</h2>
              <p className="text-muted-foreground mb-6 leading-relaxed">
                You're an athlete who is 100% committed to reaching your highest potential. Performance isn't just important to you—it's everything. You're willing to make significant sacrifices, dedicate the necessary time, and follow detailed programs because you understand that excellence requires total commitment. You're not satisfied with being good; you want to be the best version of yourself possible.
              </p>
              
              <h2 className="text-2xl font-bold mb-4 text-primary">What this means</h2>
              <p className="text-muted-foreground mb-6 leading-relaxed">
                Our elite programs demand maximum effort and provide maximum support. We leave no stone unturned—comprehensive diagnostics, precise training programming, detailed nutrition plans, psychological coaching, and constant monitoring. Every variable is optimized, every detail matters. This is for athletes who want complete, professional-level support.
              </p>
              
              <h2 className="text-2xl font-bold mb-4 text-primary">Your benefits</h2>
              <p className="text-muted-foreground leading-relaxed">
                You'll have access to the same level of sports science and coaching that professional athletes receive. We'll push you to new levels, track every metric, and continually refine your program based on data and results. This is where commitment meets expertise to produce exceptional performance.
              </p>
            </CardContent>
          </Card>

          <h2 className="text-4xl font-bold mb-8 text-center text-foreground">
            Our Plans
          </h2>

          <div className="grid md:grid-cols-3 gap-6 mb-12">
            {plans.map((plan) => (
              <Card key={plan.name} className="bg-card border-border">
                <CardContent className="p-6">
                  <h3 className="text-xl font-bold mb-3 text-foreground">{plan.name}</h3>
                  <p className="text-sm text-muted-foreground mb-4">{plan.description}</p>
                  <div className="space-y-3">
                    {Object.entries(plan.prices).map(([duration, price]) => (
                      <div key={duration} className="flex items-center justify-between">
                        <span className="text-muted-foreground">{duration}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-lg font-bold text-primary">{price}</span>
                          <Button 
                            size="sm"
                            onClick={() => handleAddToCart(plan.name, duration, price)}
                          >
                            Add
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <h2 className="text-3xl font-bold mb-8 text-center text-foreground">
            Contact Us
          </h2>

          <Card className="bg-card border-border">
            <CardContent className="p-8">
              <h3 className="text-2xl font-bold mb-6 text-primary">Elite Athlete Contact</h3>
              <ContactForm title="Elite Athlete" />
            </CardContent>
          </Card>
        </div>
      </div>

      <ScrollToTop />
      <Footer />
    </div>
  );
};

export default EliteAthletesCategory;
