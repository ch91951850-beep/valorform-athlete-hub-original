import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { ContactForm } from "@/components/ContactForm";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useCart } from "@/contexts/CartContext";
import { useToast } from "@/hooks/use-toast";
import eliteImage1 from "@/assets/elite-athlete-1.jpg";
import eliteImage2 from "@/assets/elite-athlete-2.jpg";
import { useEffect, useState } from "react";
import { DurationSelectionDialog } from "@/components/DurationSelectionDialog";
import { getElitePriceId, getPremiumElitePriceId } from "@/lib/stripePrices";

interface PlanConfig {
  name: string;
  packType: string;
  isPremium: boolean;
  options: { duration: string; price: string; discount?: string }[];
}

const EliteAthletesCategory = () => {
  const { addItem } = useCart();
  const { toast } = useToast();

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

  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<PlanConfig | null>(null);

  const planConfigs: Record<string, PlanConfig> = {
    "elite-1-pack": {
      name: "Elite 1-Pack (1/week)",
      packType: "1-Pack",
      isPremium: false,
      options: [
        { duration: "1 Month", price: "£150" },
        { duration: "3 Months", price: "£405", discount: "10% off" },
        { duration: "6 Months", price: "£765", discount: "15% off" },
        { duration: "12 Months", price: "£1440", discount: "20% off" },
      ],
    },
    "elite-2-pack": {
      name: "Elite 2-Pack (1/week)",
      packType: "2-Pack",
      isPremium: false,
      options: [
        { duration: "1 Month", price: "£250" },
        { duration: "3 Months", price: "£675", discount: "10% off" },
        { duration: "6 Months", price: "£1275", discount: "15% off" },
        { duration: "12 Months", price: "£2400", discount: "20% off" },
      ],
    },
    "elite-3-pack": {
      name: "Elite 3-Pack (1/week)",
      packType: "3-Pack",
      isPremium: false,
      options: [
        { duration: "1 Month", price: "£350" },
        { duration: "3 Months", price: "£945", discount: "10% off" },
        { duration: "6 Months", price: "£1785", discount: "15% off" },
        { duration: "12 Months", price: "£3360", discount: "20% off" },
      ],
    },
    "premium-1-pack": {
      name: "Premium Elite 1-Pack (2/week)",
      packType: "1-Pack",
      isPremium: true,
      options: [
        { duration: "1 Month", price: "£260" },
        { duration: "3 Months", price: "£702", discount: "10% off" },
        { duration: "6 Months", price: "£1326", discount: "15% off" },
        { duration: "12 Months", price: "£2496", discount: "20% off" },
      ],
    },
    "premium-2-pack": {
      name: "Premium Elite 2-Pack (2/week)",
      packType: "2-Pack",
      isPremium: true,
      options: [
        { duration: "1 Month", price: "£450" },
        { duration: "3 Months", price: "£1215", discount: "10% off" },
        { duration: "6 Months", price: "£2295", discount: "15% off" },
        { duration: "12 Months", price: "£4320", discount: "20% off" },
      ],
    },
    "premium-3-pack": {
      name: "Premium Elite 3-Pack (2/week)",
      packType: "3-Pack",
      isPremium: true,
      options: [
        { duration: "1 Month", price: "£620" },
        { duration: "3 Months", price: "£1674", discount: "10% off" },
        { duration: "6 Months", price: "£3162", discount: "15% off" },
        { duration: "12 Months", price: "£5952", discount: "20% off" },
      ],
    },
  };

  const handleOpenDialog = (packKey: string) => {
    setSelectedPlan(planConfigs[packKey]);
    setDialogOpen(true);
  };

  const handleAddToCart = (duration: string, price: string) => {
    if (!selectedPlan) return;
    
    // Get the correct price ID based on whether it's premium or standard elite
    const priceId = selectedPlan.isPremium
      ? getPremiumElitePriceId(selectedPlan.packType, duration)
      : getElitePriceId(selectedPlan.packType, duration);
    
    if (!priceId) {
      toast({
        title: "Error",
        description: "Price not found. Please try again.",
        variant: "destructive",
      });
      return;
    }
    
    addItem({
      id: `elite-${selectedPlan.name}-${duration}`,
      name: `Elite Athlete - ${selectedPlan.name}`,
      price: price,
      duration: duration,
      category: "elite",
      packType: selectedPlan.packType,
      quantity: 1,
      priceId,
    });
    toast({
      title: "Added to cart!",
      description: `${selectedPlan.name} (${duration}) has been added to your cart.`,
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

          <h2 id="pricing" className="text-3xl font-bold mb-4 text-center text-foreground">
            Elite Training Plans - 1 In-Person Session Per Week
          </h2>
          <p className="text-center text-muted-foreground mb-12 max-w-3xl mx-auto">
            Professional elite training with 1 in-person session per week per component. Save up to 20% when you commit to longer durations. All plans include weekly 30-minute check-ups, detailed progress notes, and continuous program adjustments based on your development.
          </p>

          <div className="grid md:grid-cols-3 gap-6 mb-16">
            {/* 1-Pack */}
            <Card className="bg-card border-border">
              <CardContent className="p-8">
                <div className="mb-4">
                  <span className="text-sm font-semibold text-primary bg-primary/10 px-3 py-1 rounded-full">
                    1-Pack
                  </span>
                </div>
                <h3 className="text-2xl font-bold mb-4 text-foreground">Single Component</h3>
                <p className="text-muted-foreground mb-6">
                  Choose Training, Nutrition, or Psychology. Elite-level focused development with 1 in-person session per week and comprehensive weekly support.
                </p>
                <ul className="space-y-2 text-sm text-muted-foreground mb-6">
                  <li className="flex items-start">
                    <span className="text-primary mr-2">✓</span>
                    <span>1 in-person session/week</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-primary mr-2">✓</span>
                    <span>Weekly 30-min check-ups</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-primary mr-2">✓</span>
                    <span>Detailed progress notes</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-primary mr-2">✓</span>
                    <span>Continuous adjustments</span>
                  </li>
                </ul>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-foreground">1 Month</span>
                    <span className="text-2xl font-bold text-primary">£150</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <div>
                      <span className="text-foreground">3 Months</span>
                      <span className="text-xs text-primary ml-2">(10% off)</span>
                    </div>
                    <span className="text-2xl font-bold text-primary">£405</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <div>
                      <span className="text-foreground">6 Months</span>
                      <span className="text-xs text-primary ml-2">(15% off)</span>
                    </div>
                    <span className="text-2xl font-bold text-primary">£765</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <div>
                      <span className="text-foreground">12 Months</span>
                      <span className="text-xs text-primary ml-2">(20% off)</span>
                    </div>
                    <span className="text-2xl font-bold text-primary">£1440</span>
                  </div>
                </div>
                <Button 
                  className="w-full mt-6"
                  onClick={() => handleOpenDialog("elite-1-pack")}
                >
                  Select Plan
                </Button>
              </CardContent>
            </Card>

            {/* 2-Pack */}
            <Card className="bg-card border-primary border-2">
              <CardContent className="p-8">
                <div className="mb-4">
                  <span className="text-sm font-semibold text-primary bg-primary/10 px-3 py-1 rounded-full">
                    2-Pack
                  </span>
                </div>
                <h3 className="text-2xl font-bold mb-4 text-foreground">Two Components</h3>
                <p className="text-muted-foreground mb-6">
                  Combine any two: Training, Nutrition, or Psychology. 2 in-person sessions per week for comprehensive dual-focused development.
                </p>
                <ul className="space-y-2 text-sm text-muted-foreground mb-6">
                  <li className="flex items-start">
                    <span className="text-primary mr-2">✓</span>
                    <span>2 in-person sessions/week</span>
                  </li>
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
                    <span>Integrated adjustments</span>
                  </li>
                </ul>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-foreground">1 Month</span>
                    <span className="text-2xl font-bold text-primary">£250</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <div>
                      <span className="text-foreground">3 Months</span>
                      <span className="text-xs text-primary ml-2">(10% off)</span>
                    </div>
                    <span className="text-2xl font-bold text-primary">£675</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <div>
                      <span className="text-foreground">6 Months</span>
                      <span className="text-xs text-primary ml-2">(15% off)</span>
                    </div>
                    <span className="text-2xl font-bold text-primary">£1275</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <div>
                      <span className="text-foreground">12 Months</span>
                      <span className="text-xs text-primary ml-2">(20% off)</span>
                    </div>
                    <span className="text-2xl font-bold text-primary">£2400</span>
                  </div>
                </div>
                <Button 
                  className="w-full mt-6"
                  onClick={() => handleOpenDialog("elite-2-pack")}
                >
                  Select Plan
                </Button>
              </CardContent>
            </Card>

            {/* 3-Pack */}
            <Card className="bg-card border-border">
              <CardContent className="p-8">
                <div className="mb-4">
                  <span className="text-sm font-semibold text-primary bg-primary/10 px-3 py-1 rounded-full">
                    3-Pack
                  </span>
                </div>
                <h3 className="text-2xl font-bold mb-4 text-foreground">Complete Package</h3>
                <p className="text-muted-foreground mb-6">
                  Total elite development: Training, Nutrition, and Psychology. 3 in-person sessions per week for maximum competitive advantage.
                </p>
                <ul className="space-y-2 text-sm text-muted-foreground mb-6">
                  <li className="flex items-start">
                    <span className="text-primary mr-2">✓</span>
                    <span>3 in-person sessions/week</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-primary mr-2">✓</span>
                    <span>Weekly 30-min check-ups</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-primary mr-2">✓</span>
                    <span>Complete holistic tracking</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-primary mr-2">✓</span>
                    <span>Full integration across all areas</span>
                  </li>
                </ul>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-foreground">1 Month</span>
                    <span className="text-2xl font-bold text-primary">£350</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <div>
                      <span className="text-foreground">3 Months</span>
                      <span className="text-xs text-primary ml-2">(10% off)</span>
                    </div>
                    <span className="text-2xl font-bold text-primary">£945</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <div>
                      <span className="text-foreground">6 Months</span>
                      <span className="text-xs text-primary ml-2">(15% off)</span>
                    </div>
                    <span className="text-2xl font-bold text-primary">£1785</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <div>
                      <span className="text-foreground">12 Months</span>
                      <span className="text-xs text-primary ml-2">(20% off)</span>
                    </div>
                    <span className="text-2xl font-bold text-primary">£3360</span>
                  </div>
                </div>
                <Button 
                  className="w-full mt-6"
                  onClick={() => handleOpenDialog("elite-3-pack")}
                >
                  Select Plan
                </Button>
              </CardContent>
            </Card>
          </div>

          <h2 className="text-3xl font-bold mb-4 text-center text-foreground">
            Premium Elite Plans - 2 In-Person Sessions Per Component
          </h2>
          <p className="text-center text-muted-foreground mb-12 max-w-3xl mx-auto">
            Maximum intensity training with 2 in-person sessions per week per component. Ideal for athletes pursuing peak performance with accelerated development timelines. Save up to 20% with upfront commitment.
          </p>

          <div className="grid md:grid-cols-3 gap-6 mb-12">
            {/* Premium 1-Pack */}
            <Card className="bg-card border-border">
              <CardContent className="p-8">
                <div className="mb-4">
                  <span className="text-sm font-semibold text-primary bg-primary/10 px-3 py-1 rounded-full">
                    Premium 1-Pack
                  </span>
                </div>
                <h3 className="text-2xl font-bold mb-4 text-foreground">Single Component</h3>
                <p className="text-muted-foreground mb-6">
                  Choose Training, Nutrition, or Psychology. 2 in-person sessions per week for accelerated progress and intensive development.
                </p>
                <ul className="space-y-2 text-sm text-muted-foreground mb-6">
                  <li className="flex items-start">
                    <span className="text-primary mr-2">✓</span>
                    <span>2 in-person sessions/week</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-primary mr-2">✓</span>
                    <span>Weekly 30-min check-ups</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-primary mr-2">✓</span>
                    <span>Intensive progress monitoring</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-primary mr-2">✓</span>
                    <span>Rapid adjustments</span>
                  </li>
                </ul>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-foreground">1 Month</span>
                    <span className="text-2xl font-bold text-primary">£260</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <div>
                      <span className="text-foreground">3 Months</span>
                      <span className="text-xs text-primary ml-2">(10% off)</span>
                    </div>
                    <span className="text-2xl font-bold text-primary">£702</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <div>
                      <span className="text-foreground">6 Months</span>
                      <span className="text-xs text-primary ml-2">(15% off)</span>
                    </div>
                    <span className="text-2xl font-bold text-primary">£1326</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <div>
                      <span className="text-foreground">12 Months</span>
                      <span className="text-xs text-primary ml-2">(20% off)</span>
                    </div>
                    <span className="text-2xl font-bold text-primary">£2496</span>
                  </div>
                </div>
                <Button 
                  className="w-full mt-6"
                  onClick={() => handleOpenDialog("premium-1-pack")}
                >
                  Select Plan
                </Button>
              </CardContent>
            </Card>

            {/* Premium 2-Pack */}
            <Card className="bg-card border-primary border-2">
              <CardContent className="p-8">
                <div className="mb-4">
                  <span className="text-sm font-semibold text-primary bg-primary/10 px-3 py-1 rounded-full">
                    Premium 2-Pack
                  </span>
                </div>
                <h3 className="text-2xl font-bold mb-4 text-foreground">Two Components</h3>
                <p className="text-muted-foreground mb-6">
                  Combine any two components with 2 in-person sessions per week each. Total of 4 weekly sessions for elite dual-focused transformation.
                </p>
                <ul className="space-y-2 text-sm text-muted-foreground mb-6">
                  <li className="flex items-start">
                    <span className="text-primary mr-2">✓</span>
                    <span>4 in-person sessions/week total</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-primary mr-2">✓</span>
                    <span>Weekly 30-min check-ups</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-primary mr-2">✓</span>
                    <span>Dual intensive tracking</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-primary mr-2">✓</span>
                    <span>Synchronized programming</span>
                  </li>
                </ul>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-foreground">1 Month</span>
                    <span className="text-2xl font-bold text-primary">£450</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <div>
                      <span className="text-foreground">3 Months</span>
                      <span className="text-xs text-primary ml-2">(10% off)</span>
                    </div>
                    <span className="text-2xl font-bold text-primary">£1215</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <div>
                      <span className="text-foreground">6 Months</span>
                      <span className="text-xs text-primary ml-2">(15% off)</span>
                    </div>
                    <span className="text-2xl font-bold text-primary">£2295</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <div>
                      <span className="text-foreground">12 Months</span>
                      <span className="text-xs text-primary ml-2">(20% off)</span>
                    </div>
                    <span className="text-2xl font-bold text-primary">£4320</span>
                  </div>
                </div>
                <Button 
                  className="w-full mt-6"
                  onClick={() => handleOpenDialog("premium-2-pack")}
                >
                  Select Plan
                </Button>
              </CardContent>
            </Card>

            {/* Premium 3-Pack */}
            <Card className="bg-card border-border">
              <CardContent className="p-8">
                <div className="mb-4">
                  <span className="text-sm font-semibold text-primary bg-primary/10 px-3 py-1 rounded-full">
                    Premium 3-Pack
                  </span>
                </div>
                <h3 className="text-2xl font-bold mb-4 text-foreground">Complete Elite Package</h3>
                <p className="text-muted-foreground mb-6">
                  Maximum elite development across all three components. 6 in-person sessions per week for unparalleled transformation and peak performance.
                </p>
                <ul className="space-y-2 text-sm text-muted-foreground mb-6">
                  <li className="flex items-start">
                    <span className="text-primary mr-2">✓</span>
                    <span>6 in-person sessions/week total</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-primary mr-2">✓</span>
                    <span>Weekly 30-min check-ups</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-primary mr-2">✓</span>
                    <span>Complete intensive monitoring</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-primary mr-2">✓</span>
                    <span>Full holistic integration</span>
                  </li>
                </ul>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-foreground">1 Month</span>
                    <span className="text-2xl font-bold text-primary">£650</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <div>
                      <span className="text-foreground">3 Months</span>
                      <span className="text-xs text-primary ml-2">(10% off)</span>
                    </div>
                    <span className="text-2xl font-bold text-primary">£1755</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <div>
                      <span className="text-foreground">6 Months</span>
                      <span className="text-xs text-primary ml-2">(15% off)</span>
                    </div>
                    <span className="text-2xl font-bold text-primary">£3315</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <div>
                      <span className="text-foreground">12 Months</span>
                      <span className="text-xs text-primary ml-2">(20% off)</span>
                    </div>
                    <span className="text-2xl font-bold text-primary">£6240</span>
                  </div>
                </div>
                <Button 
                  className="w-full mt-6"
                  onClick={() => handleOpenDialog("premium-3-pack")}
                >
                  Select Plan
                </Button>
              </CardContent>
            </Card>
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
        onSelect={handleAddToCart}
      />

      <ScrollToTop />
      <Footer />
    </div>
  );
};

export default EliteAthletesCategory;
