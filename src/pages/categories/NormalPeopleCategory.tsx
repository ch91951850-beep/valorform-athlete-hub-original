import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { ContactForm } from "@/components/ContactForm";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Check } from "lucide-react";
import { useCart } from "@/contexts/CartContext";
import { useToast } from "@/hooks/use-toast";

const NormalPeopleCategory = () => {
  const { addItem } = useCart();
  const { toast } = useToast();

  const plans = [
    {
      name: "1-Pack (Choose One)",
      description: "Choose either Training, Nutrition, OR Psychology. Perfect for focusing on one area of improvement. Includes 1 session per week.",
      prices: {
        "1 Month": "£30",
        "3 Months": "£80",
        "6 Months": "£150",
        "12 Months": "£280",
      },
      category: "fitness" as const,
    },
    {
      name: "2-Pack (Choose Two)",
      description: "Select any two from Training, Nutrition, and Psychology. Comprehensive approach to fitness. Includes 1 session per week for each selected area.",
      prices: {
        "1 Month": "£51",
        "3 Months": "£136",
        "6 Months": "£255",
        "12 Months": "£476",
      },
      category: "fitness" as const,
    },
    {
      name: "3-Pack (All Three)",
      description: "Complete package including Training, Nutrition, AND Psychology. Maximum support for your fitness journey. Includes 1 session per week for all three areas.",
      prices: {
        "1 Month": "£67.50",
        "3 Months": "£180",
        "6 Months": "£300",
        "12 Months": "£560",
      },
      category: "fitness" as const,
    },
  ];

  const handleAddToCart = (planName: string, duration: string, price: string) => {
    addItem({
      id: `fitness-${planName}-${duration}`,
      name: `Fitness Enthusiast - ${planName}`,
      price: price,
      duration: duration,
      category: "fitness",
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
            Fitness Enthusiasts
          </h1>
          
          <Card className="bg-card border-border mb-12">
            <CardContent className="p-8">
              <h2 className="text-2xl font-bold mb-4 text-primary">Who are you?</h2>
              <p className="text-muted-foreground mb-6 leading-relaxed">
                You're someone who wants to improve your health and fitness, but you're balancing it with other life priorities. You're willing to make positive changes, but you need a program that fits realistically into your busy schedule. You might have work commitments, family responsibilities, or other factors that mean training can't be your number one focus—and that's completely okay.
              </p>
              
              <h2 className="text-2xl font-bold mb-4 text-primary">What this means</h2>
              <p className="text-muted-foreground mb-6 leading-relaxed">
                Our programs for fitness enthusiasts are designed to be effective without being overwhelming. We focus on sustainable habits, realistic training frequencies, and flexible nutrition that fits your lifestyle. You'll still get science-based programming and expert guidance, but adapted to your available time and commitment level.
              </p>
              
              <h2 className="text-2xl font-bold mb-4 text-primary">Your benefits</h2>
              <p className="text-muted-foreground leading-relaxed">
                You'll improve your fitness, feel better, look better, and build healthy habits that last—all without sacrificing the other important things in your life. Our approach is about progress, not perfection, making fitness a positive addition to your life rather than an overwhelming obligation.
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
              <h3 className="text-2xl font-bold mb-6 text-primary">Fitness Enthusiast Contact</h3>
              <ContactForm title="Fitness Enthusiast" />
            </CardContent>
          </Card>
        </div>
      </div>

      <ScrollToTop />
      <Footer />
    </div>
  );
};

export default NormalPeopleCategory;
