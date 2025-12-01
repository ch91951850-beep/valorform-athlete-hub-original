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

const EliteAthletesCategory = () => {
  const { addItem } = useCart();
  const { toast } = useToast();

  const handleAddToCart = (planName: string, duration: string, price: string) => {
    addItem({
      id: `elite-${planName}-${duration}`,
      name: `Elite Athlete - ${planName}`,
      price: price,
      duration: duration,
      category: "elite",
      packType: planName,
      quantity: 1,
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

          <h2 id="pricing" className="text-3xl font-bold mb-4 text-center text-foreground">
            Periodized Monthly Plans
          </h2>
          <p className="text-center text-muted-foreground mb-12 max-w-3xl mx-auto">
            Comprehensive monthly programs with continuous support and professional guidance. All plans include weekly 30-minute check-ups where we review your progress, send detailed notes, and modify training loads and/or diet based on your development. Long-term plans include monthly in-person sessions for enhanced performance optimization.
          </p>

          <div className="grid md:grid-cols-3 gap-6 mb-12">
            {/* 1-Pack: Training */}
            <Card className="bg-card border-border">
              <CardContent className="p-8">
                <div className="mb-4">
                  <span className="text-sm font-semibold text-primary bg-primary/10 px-3 py-1 rounded-full">
                    1-Pack
                  </span>
                </div>
                <h3 className="text-2xl font-bold mb-4 text-foreground">Training</h3>
                <p className="text-muted-foreground mb-6">
                  Elite-level focused training with weekly progress reviews and load adjustments for peak performance.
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
                  onClick={() => handleAddToCart("Elite Athlete Monthly 1-Pack", "1 Month", "£65")}
                >
                  Select Plan
                </Button>
              </CardContent>
            </Card>

            {/* 2-Pack: Training + One More */}
            <Card className="bg-card border-primary border-2">
              <CardContent className="p-8">
                <div className="mb-4">
                  <span className="text-sm font-semibold text-primary bg-primary/10 px-3 py-1 rounded-full">
                    2-Pack
                  </span>
                </div>
                <h3 className="text-2xl font-bold mb-4 text-foreground">Training + One More</h3>
                <p className="text-muted-foreground mb-6">
                  Combine elite training with either Nutrition or Psychology for comprehensive performance development.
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
                  onClick={() => handleAddToCart("Elite Athlete Monthly 2-Pack", "1 Month", "£110")}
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
                  Total elite athlete development: Training, Nutrition, and Psychology for maximum competitive advantage.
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
                  onClick={() => handleAddToCart("Elite Athlete Monthly 3-Pack", "1 Month", "£130")}
                >
                  Select Plan
                </Button>
              </CardContent>
            </Card>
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

      <ScrollToTop />
      <Footer />
    </div>
  );
};

export default EliteAthletesCategory;
