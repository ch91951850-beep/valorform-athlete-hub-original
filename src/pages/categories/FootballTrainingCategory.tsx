import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { ContactForm } from "@/components/ContactForm";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { PricingCalculator } from "@/components/PricingCalculator";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { useCart } from "@/contexts/CartContext";
import footballImage from "@/assets/services/football-training.jpg";

const FootballTrainingCategory = () => {
  const { toast } = useToast();
  const { addItem } = useCart();
  const [selectedPacks, setSelectedPacks] = useState<string[]>([]);

  const trainingPacks = [
    "Speed",
    "Agility & COD",
    "Conditioning",
    "Power",
    "Skills",
    "Tactics",
    "Game Intelligence",
    "Mobility",
  ];

  const individualPricing = [
    { name: "1 Training Session", price: "£20" },
    { name: "1 Evaluation", price: "£15" },
  ];

  const monthlyPlans = [
    { duration: "1 Month", price: "£80" },
    { duration: "3 Months", price: "£150" },
    { duration: "6 Months", price: "£350" },
    { duration: "12 Months", price: "£700" },
  ];

  const togglePack = (pack: string) => {
    setSelectedPacks(prev =>
      prev.includes(pack) ? prev.filter(p => p !== pack) : [...prev, pack]
    );
  };

  const handleAddToCart = (name: string, duration: string, price: string) => {
    addItem({
      id: `football-${name.replace(/\s+/g, '-')}-${duration}`,
      name: `Football Training - ${name}`,
      price: price,
      duration: duration,
      category: "football",
      quantity: 1,
    });
    toast({
      title: "Added to cart!",
      description: `${name} (${duration}) has been added to your cart.`,
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <h1 className="text-5xl md:text-6xl font-bold mb-6 text-foreground">
            Football Training
          </h1>
          
          <img 
            src={footballImage} 
            alt="Football Training" 
            className="w-full h-64 object-cover rounded-lg mb-8 shadow-lg"
          />
          
          <Card className="bg-card border-border mb-12">
            <CardContent className="p-8">
              <h2 className="text-2xl font-bold mb-4 text-primary">What is it?</h2>
              <p className="text-muted-foreground mb-6 leading-relaxed">
                Football Training is sport-specific programming designed to enhance your performance on the pitch. These are specialized sessions that target the exact physical demands of football—combining speed, agility, power, conditioning, and technical skills. Each session is tailored to develop the specific attributes needed for football excellence.
              </p>
              
              <h2 className="text-2xl font-bold mb-4 text-primary">Why is it important?</h2>
              <p className="text-muted-foreground mb-6 leading-relaxed">
                General fitness isn't enough for football excellence. The sport requires unique combinations of explosive power, rapid direction changes, sustained high-intensity efforts, and technical precision under fatigue. Sport-specific training bridges the gap between being fit and being football-ready.
              </p>
              
              <h2 className="text-2xl font-bold mb-4 text-primary">What is it for?</h2>
              <p className="text-muted-foreground leading-relaxed">
                This training is for players who want to maximize their on-field performance. Whether you're aiming to increase your speed, improve your endurance, sharpen your skills, or develop tactical intelligence, these programs are designed to make you a more complete and competitive footballer.
              </p>
            </CardContent>
          </Card>

          <h2 id="pricing" className="text-3xl font-bold mb-8 text-center text-foreground">
            Pricing & Training Plans
          </h2>

          <Card className="bg-card border-border mb-8">
            <CardContent className="p-6">
              <p className="text-muted-foreground mb-2">
                <strong className="text-foreground">Monthly Plans & Trial Sessions:</strong> Focus on general football development across all areas.
              </p>
              <p className="text-muted-foreground">
                <strong className="text-foreground">1-8 Packs:</strong> For athletes who want specific, targeted training in particular areas (Speed, Agility, Conditioning, etc.).
              </p>
            </CardContent>
          </Card>

          <div className="grid md:grid-cols-2 gap-6 mb-12">
            <Card className="bg-card border-border">
              <CardContent className="p-6">
                <h3 className="text-xl font-bold mb-4 text-foreground">Individual Sessions</h3>
                <div className="space-y-3">
                  {individualPricing.map((item) => (
                    <div key={item.name} className="flex justify-between items-center">
                      <span className="text-muted-foreground">{item.name}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-2xl font-bold text-primary">{item.price}</span>
                        <Button 
                          size="sm"
                          onClick={() => handleAddToCart(item.name, "Single Session", item.price)}
                        >
                          Add
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card border-border">
              <CardContent className="p-6">
                <h3 className="text-xl font-bold mb-4 text-foreground">Monthly Plans</h3>
                <p className="text-sm text-muted-foreground mb-4">Includes 1 session per week</p>
                <div className="space-y-3">
                  {monthlyPlans.map((plan) => (
                    <div key={plan.duration} className="flex justify-between items-center">
                      <span className="text-muted-foreground">{plan.duration}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-2xl font-bold text-primary">{plan.price}</span>
                        <Button
                          size="sm"
                          onClick={() => handleAddToCart("Monthly Plan", plan.duration, plan.price)}
                        >
                          Add
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="mb-12">
            <PricingCalculator />
          </div>

          <Card className="bg-card border-border mb-12">
            <CardContent className="p-8">
              <h3 className="text-2xl font-bold mb-6 text-foreground">Select Your Training Focus (1-8 Packs)</h3>
              <p className="text-muted-foreground mb-4">Choose which specific areas you want to focus on:</p>
              <p className="text-sm text-muted-foreground mb-6">
                All training sessions are 45 minutes. Each session must be used within a month.
              </p>
              <div className="grid md:grid-cols-2 gap-4 mb-6">
                {trainingPacks.map((pack) => (
                  <div
                    key={pack}
                    className="flex items-center space-x-3 p-4 rounded-md border border-border hover:border-primary transition-colors cursor-pointer"
                    onClick={() => togglePack(pack)}
                  >
                    <Checkbox
                      checked={selectedPacks.includes(pack)}
                      onCheckedChange={() => togglePack(pack)}
                    />
                    <label className="cursor-pointer text-foreground">{pack}</label>
                  </div>
                ))}
              </div>
              <p className="text-sm text-muted-foreground">
                Selected: {selectedPacks.length} pack{selectedPacks.length !== 1 ? 's' : ''}
              </p>
            </CardContent>
          </Card>

          <h2 className="text-3xl font-bold mb-8 text-center text-foreground">
            Training Pack Pricing
          </h2>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
            {[
              { packs: 1, price: "£80" },
              { packs: 2, price: "£144" },
              { packs: 3, price: "£208" },
              { packs: 4, price: "£272" },
              { packs: 5, price: "£336" },
              { packs: 6, price: "£400" },
              { packs: 7, price: "£464" },
              { packs: 8, price: "£528" },
            ].map((pack) => (
              <Card 
                key={pack.packs} 
                className={`bg-card border-2 transition-all duration-300 ${
                  selectedPacks.length === pack.packs 
                    ? 'border-primary shadow-accent-glow' 
                    : 'border-border'
                }`}
              >
                <CardContent className="p-6 text-center">
                  <h3 className="text-xl font-bold mb-2 text-foreground">
                    {pack.packs}-Pack
                  </h3>
                  <p className="text-3xl font-bold text-primary mb-4">{pack.price}</p>
                  <p className="text-sm text-muted-foreground mb-4">
                    {pack.packs} session{pack.packs !== 1 ? 's' : ''}
                  </p>
                  <p className="text-xs text-muted-foreground italic">
                    Must be used within a month
                  </p>
                  <Button 
                    size="sm" 
                    className="w-full"
                    onClick={() => handleAddToCart(
                      `${pack.packs}-Pack Training`,
                      `${pack.packs} Pack`,
                      pack.price
                    )}
                  >
                    Add to Cart
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>

          <h2 className="text-3xl font-bold mb-8 text-center text-foreground">
            Contact Us
          </h2>
          
          <Card className="bg-card border-border">
            <CardContent className="p-8">
              <ContactForm showCategorySelection={true} />
            </CardContent>
          </Card>
        </div>
      </div>

      <ScrollToTop />
      <Footer />
    </div>
  );
};

export default FootballTrainingCategory;
