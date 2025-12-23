import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { ContactForm } from "@/components/ContactForm";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useCart } from "@/contexts/CartContext";
import footballImage from "@/assets/services/football-training.jpg";
import { useEffect, useState } from "react";
import { DurationSelectionDialog } from "@/components/DurationSelectionDialog";

interface PlanConfig {
  name: string;
  packType: string;
  options: { duration: string; price: string }[];
}

const FootballTrainingCategory = () => {
  const { toast } = useToast();
  const { addItem } = useCart();

  useEffect(() => {
    if (window.location.hash === '#pricing') {
      setTimeout(() => {
        const element = document.getElementById('pricing');
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 100);
    }
  }, []);

  const soloPricing = [
    { name: "1 Session", price: "£35", priceNum: 35 },
    { name: "5 Pack", price: "£170", priceNum: 170 },
    { name: "10 Pack", price: "£310", priceNum: 310 },
    { name: "20 Pack", price: "£590", priceNum: 590 },
  ];

  const dualForcePricing = [
    { name: "1 Session", price: "£50", priceNum: 50, savings: "£20" },
    { name: "5 Pack", price: "£250", priceNum: 250, savings: "£90" },
    { name: "10 Pack", price: "£480", priceNum: 480, savings: "£140" },
    { name: "20 Pack", price: "£920", priceNum: 920, savings: "£260" },
  ];

  const eliteTrioPricing = [
    { name: "1 Session", price: "£60", priceNum: 60, savings: "£45" },
    { name: "5 Pack", price: "£300", priceNum: 300, savings: "£210" },
    { name: "10 Pack", price: "£570", priceNum: 570, savings: "£360" },
    { name: "20 Pack", price: "£1100", priceNum: 1100, savings: "£670" },
  ];

  const strikerSpecialPricing = [
    { name: "1 Session", price: "£65", priceNum: 65 },
    { name: "5 Pack", price: "£315", priceNum: 315 },
    { name: "10 Pack", price: "£620", priceNum: 620 },
    { name: "20 Pack", price: "£1190", priceNum: 1190 },
  ];

  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<PlanConfig | null>(null);

  const planConfigs: Record<string, PlanConfig> = {
    "1-Pack": {
      name: "Football Training - Monthly 1-Pack",
      packType: "1-Pack: Football Training",
      options: [
        { duration: "1 Month", price: "£65" },
        { duration: "3 Months", price: "£175" },
        { duration: "6 Months", price: "£320" },
        { duration: "12 Months", price: "£620" },
      ],
    },
    "2-Pack": {
      name: "Football Training - Monthly 2-Pack",
      packType: "2-Pack: Football + Gym OR Nutrition",
      options: [
        { duration: "1 Month", price: "£110" },
        { duration: "3 Months", price: "£295" },
        { duration: "6 Months", price: "£545" },
        { duration: "12 Months", price: "£1050" },
      ],
    },
    "3-Pack": {
      name: "Football Training - Monthly 3-Pack",
      packType: "3-Pack: Football + Gym + Nutrition",
      options: [
        { duration: "1 Month", price: "£130" },
        { duration: "3 Months", price: "£370" },
        { duration: "6 Months", price: "£680" },
        { duration: "12 Months", price: "£1200" },
      ],
    },
  };

  const handleOpenDialog = (packKey: string) => {
    setSelectedPlan(planConfigs[packKey]);
    setDialogOpen(true);
  };

  const handleSelectPlan = (duration: string, price: string) => {
    if (!selectedPlan) return;
    handleAddToCart(selectedPlan.name, duration, price);
  };

  const handleAddToCart = (name: string, duration: string, price: string) => {
    addItem({
      id: `football-${name.replace(/\s+/g, '-')}-${duration}`,
      name: name,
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

          {/* Solo Athlete Pack */}
          <Card className="bg-card border-border mb-8">
            <CardContent className="p-8">
              <h3 className="text-2xl font-bold mb-4 text-foreground">Solo Athlete Pack</h3>
              <p className="text-muted-foreground mb-6">
                Training will focus on what the athlete prefers, combined with my professional suggestions which the athlete can incorporate as well. Each session is tailored to your individual goals and development needs.
              </p>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {soloPricing.map((item) => (
                  <div key={item.name} className="bg-background/50 rounded-lg p-4 text-center border border-border">
                    <h4 className="font-semibold text-foreground mb-2">{item.name}</h4>
                    <p className="text-3xl font-bold text-primary mb-3">{item.price}</p>
                    {item.name === "1 Session" && <p className="text-xs text-muted-foreground mb-3">per hour</p>}
                    <Button 
                      size="sm" 
                      className="w-full"
                      onClick={() => handleAddToCart(`Solo ${item.name}`, item.name, item.price)}
                    >
                      Add to Cart
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Dual Force Pack */}
          <Card className="bg-card border-border mb-8">
            <CardContent className="p-8">
              <h3 className="text-2xl font-bold mb-2 text-foreground">Dual Force Pack</h3>
              <p className="text-sm text-primary font-semibold mb-4">For 2 Athletes Training Together</p>
              <p className="text-muted-foreground mb-4">
                Train with a partner and save! Both athletes receive the same quality training, focusing on what they prefer plus my professional suggestions. Perfect for friends, teammates, or siblings looking to improve together.
              </p>
              <p className="text-sm text-muted-foreground mb-6 italic">
                <strong>Requirements:</strong> Both athletes must be almost the same age (can vary by one year) and at the same skill level.
              </p>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {dualForcePricing.map((item) => (
                  <div key={item.name} className="bg-background/50 rounded-lg p-4 text-center border border-border">
                    <h4 className="font-semibold text-foreground mb-2">{item.name}</h4>
                    <p className="text-3xl font-bold text-primary mb-1">{item.price}</p>
                    <p className="text-sm text-green-500 font-semibold mb-3">Save {item.savings} vs Solo</p>
                    <Button 
                      size="sm" 
                      className="w-full"
                      onClick={() => handleAddToCart(`Dual Force ${item.name}`, item.name, item.price)}
                    >
                      Add to Cart
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Elite Trio Pack */}
          <Card className="bg-card border-border mb-8">
            <CardContent className="p-8">
              <h3 className="text-2xl font-bold mb-2 text-foreground">Elite Trio Pack</h3>
              <p className="text-sm text-primary font-semibold mb-4">For 3 Athletes Training Together</p>
              <p className="text-muted-foreground mb-4">
                Maximum savings with trio training! All three athletes receive premium quality training, focusing on their preferences plus my professional suggestions. Ideal for small groups of friends or teammates committed to improving together.
              </p>
              <p className="text-sm text-muted-foreground mb-6 italic">
                <strong>Requirements:</strong> All 3 athletes must be almost the same age (can vary by one year) and at the same skill level.
              </p>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {eliteTrioPricing.map((item) => (
                  <div key={item.name} className="bg-background/50 rounded-lg p-4 text-center border border-border">
                    <h4 className="font-semibold text-foreground mb-2">{item.name}</h4>
                    <p className="text-3xl font-bold text-primary mb-1">{item.price}</p>
                    <p className="text-sm text-green-500 font-semibold mb-3">Save {item.savings} vs Solo</p>
                    <Button 
                      size="sm" 
                      className="w-full"
                      onClick={() => handleAddToCart(`Elite Trio ${item.name}`, item.name, item.price)}
                    >
                      Add to Cart
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Striker Special Pack */}
          <Card className="bg-card border-primary border-2 mb-8">
            <CardContent className="p-8">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-2xl font-bold text-foreground">Striker Special</h3>
                <div className="bg-primary text-primary-foreground px-4 py-1 rounded-full text-sm font-semibold">
                  Elite Training
                </div>
              </div>
              <p className="text-muted-foreground mb-6">
                Specialized training designed specifically for strikers focusing on finishing, positioning, movement, and goal-scoring instincts. Training will focus on what the athlete prefers combined with my professional suggestions which the athlete can take as well. Perfect for forwards looking to maximize their goal-scoring ability.
              </p>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {strikerSpecialPricing.map((item) => (
                  <div key={item.name} className="bg-background/50 rounded-lg p-4 text-center border border-border">
                    <h4 className="font-semibold text-foreground mb-2">{item.name}</h4>
                    <p className="text-3xl font-bold text-primary mb-3">{item.price}</p>
                    {item.name === "1 Session" && <p className="text-xs text-muted-foreground mb-3">per hour</p>}
                    <Button 
                      size="sm" 
                      className="w-full"
                      onClick={() => handleAddToCart(`Striker Special ${item.name}`, item.name, item.price)}
                    >
                      Add to Cart
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Periodized Monthly Plans */}
          <h2 className="text-3xl font-bold mb-4 text-center text-foreground">
            Periodized Monthly Plans
          </h2>
          <p className="text-center text-muted-foreground mb-12 max-w-3xl mx-auto">
            Comprehensive monthly programs with continuous support and professional guidance. All plans include weekly 30-minute check-ups where we review your progress, send detailed notes, and modify training loads based on your development. Long-term plans include monthly in-person sessions for enhanced performance optimization.
          </p>

          <div className="grid md:grid-cols-3 gap-6 mb-12">
            {/* 1-Pack: Football Training */}
            <Card className="bg-card border-border">
              <CardContent className="p-8">
                <div className="mb-4">
                  <span className="text-sm font-semibold text-primary bg-primary/10 px-3 py-1 rounded-full">
                    1-Pack
                  </span>
                </div>
                <h3 className="text-2xl font-bold mb-4 text-foreground">Football Training</h3>
                <p className="text-muted-foreground mb-6">
                  Focused football-specific training with weekly progress reviews and tactical adjustments.
                </p>
                <ul className="space-y-2 text-sm text-muted-foreground mb-6">
                  <li className="flex items-start">
                    <span className="text-primary mr-2">✓</span>
                    <span>Weekly 30-min check-ups</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-primary mr-2">✓</span>
                    <span>Training load adjustments</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-primary mr-2">✓</span>
                    <span>6mo: 1 in-person/month</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-primary mr-2">✓</span>
                    <span>12mo: 2 in-person/month</span>
                  </li>
                </ul>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-foreground">1 Month</span>
                    <span className="text-2xl font-bold text-primary">£65</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-foreground">3 Months</span>
                    <span className="text-2xl font-bold text-primary">£175</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-foreground">6 Months</span>
                    <span className="text-2xl font-bold text-primary">£320</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-foreground">12 Months</span>
                    <span className="text-2xl font-bold text-primary">£620</span>
                  </div>
                </div>
                <Button 
                  className="w-full mt-6"
                  onClick={() => handleOpenDialog("1-Pack")}
                >
                  Select Plan
                </Button>
              </CardContent>
            </Card>

            {/* 2-Pack: Football + One More */}
            <Card className="bg-card border-primary border-2">
              <CardContent className="p-8">
                <div className="mb-4">
                  <span className="text-sm font-semibold text-primary bg-primary/10 px-3 py-1 rounded-full">
                    2-Pack
                  </span>
                </div>
                <h3 className="text-2xl font-bold mb-4 text-foreground">Football + One More</h3>
                <p className="text-muted-foreground mb-6">
                  Combine football training with either Gym or Nutrition for enhanced performance development.
                </p>
                <ul className="space-y-2 text-sm text-muted-foreground mb-6">
                  <li className="flex items-start">
                    <span className="text-primary mr-2">✓</span>
                    <span>Weekly 30-min check-ups</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-primary mr-2">✓</span>
                    <span>Dual progress tracking</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-primary mr-2">✓</span>
                    <span>6mo: 1 in-person/month</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-primary mr-2">✓</span>
                    <span>12mo: 2 in-person/month</span>
                  </li>
                </ul>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-foreground">1 Month</span>
                    <span className="text-2xl font-bold text-primary">£110</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-foreground">3 Months</span>
                    <span className="text-2xl font-bold text-primary">£295</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-foreground">6 Months</span>
                    <span className="text-2xl font-bold text-primary">£545</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-foreground">12 Months</span>
                    <span className="text-2xl font-bold text-primary">£1050</span>
                  </div>
                </div>
                <Button 
                  className="w-full mt-6"
                  onClick={() => handleOpenDialog("2-Pack")}
                >
                  Select Plan
                </Button>
              </CardContent>
            </Card>

            {/* 3-Pack: Complete Package */}
            <Card className="bg-card border-border">
              <CardContent className="p-8">
                <div className="mb-4">
                  <span className="text-sm font-semibold text-primary bg-primary/10 px-3 py-1 rounded-full">
                    3-Pack
                  </span>
                </div>
                <h3 className="text-2xl font-bold mb-4 text-foreground">Complete Package</h3>
                <p className="text-muted-foreground mb-6">
                  Total athlete development: Football, Gym, and Nutrition for maximum performance gains.
                </p>
                <ul className="space-y-2 text-sm text-muted-foreground mb-6">
                  <li className="flex items-start">
                    <span className="text-primary mr-2">✓</span>
                    <span>Weekly 30-min check-ups</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-primary mr-2">✓</span>
                    <span>Complete tracking</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-primary mr-2">✓</span>
                    <span>6mo: 1 in-person/month</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-primary mr-2">✓</span>
                    <span>12mo: 2 in-person/month</span>
                  </li>
                </ul>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-foreground">1 Month</span>
                    <span className="text-2xl font-bold text-primary">£130</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-foreground">3 Months</span>
                    <span className="text-2xl font-bold text-primary">£370</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-foreground">6 Months</span>
                    <span className="text-2xl font-bold text-primary">£680</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-foreground">12 Months</span>
                    <span className="text-2xl font-bold text-primary">£1200</span>
                  </div>
                </div>
                <Button 
                  className="w-full mt-6"
                  onClick={() => handleOpenDialog("3-Pack")}
                >
                  Select Plan
                </Button>
              </CardContent>
            </Card>
          </div>

          <div className="text-center mb-12">
            <Button 
              variant="outline"
              size="lg"
              className="shadow-accent-glow"
              onClick={() => window.location.href = '/view-plans#football'}
            >
              View All Pricing & Packs
            </Button>
          </div>

          <div className="bg-card border border-border rounded-lg p-6 mb-12">
            <h3 className="text-xl font-bold mb-3 text-foreground">In-Person Session Benefits (6 & 12 Month Plans):</h3>
            <p className="text-muted-foreground mb-4">
              Long-term commitment plans include regular in-person sessions where you can use the time for:
            </p>
            <ul className="grid md:grid-cols-2 gap-3 text-muted-foreground">
              <li className="flex items-start">
                <span className="text-primary mr-2">•</span>
                <span>Technique checks and form corrections</span>
              </li>
              <li className="flex items-start">
                <span className="text-primary mr-2">•</span>
                <span>Performance testing and assessments</span>
              </li>
              <li className="flex items-start">
                <span className="text-primary mr-2">•</span>
                <span>Motivation and goal-setting sessions</span>
              </li>
              <li className="flex items-start">
                <span className="text-primary mr-2">•</span>
                <span>Elite-level feedback and tactical insights</span>
              </li>
            </ul>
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

      <DurationSelectionDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        planName={selectedPlan?.name || ""}
        packType={selectedPlan?.packType || ""}
        options={selectedPlan?.options || []}
        onSelect={handleSelectPlan}
      />

      <ScrollToTop />
      <Footer />
    </div>
  );
};

export default FootballTrainingCategory;
