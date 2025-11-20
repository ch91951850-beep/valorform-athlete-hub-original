import { useState } from "react";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ChevronLeft, ChevronRight } from "lucide-react";
import eliteImg1 from "@/assets/elite-athlete-1.jpg";
import eliteImg2 from "@/assets/elite-athlete-2.jpg";

const EliteAthletes = () => {
  const [selectedDuration, setSelectedDuration] = useState<string | null>(null);
  const [currentPackIndex, setCurrentPackIndex] = useState(0);

  const plans = [
    { 
      duration: "1 Month",
      packs: [
        { name: "1 Pack", price: "£100", features: ["Performance Diagnostic", "2 Training Sessions/Week", "Email Support"] },
        { name: "2 Packs", price: "£180", features: ["Everything in 1 Pack", "4 Training Sessions/Week", "Nutrition Plan", "Progress Tracking"] },
        { name: "3 Packs (Complete)", price: "£225", features: ["Everything in 2 Packs", "Daily Training Sessions", "Psychology Coaching", "24/7 Priority Support", "Lactate & Body Analysis"] },
      ]
    },
    { 
      duration: "3 Months",
      packs: [
        { name: "1 Pack", price: "£270", features: ["Performance Diagnostic", "2 Training Sessions/Week", "Email Support", "Monthly Review"] },
        { name: "2 Packs", price: "£486", features: ["Everything in 1 Pack", "4 Training Sessions/Week", "Comprehensive Nutrition Plan", "Bi-weekly Progress Reviews"] },
        { name: "3 Packs (Complete)", price: "£600", features: ["Everything in 2 Packs", "Daily Training Sessions", "Advanced Psychology Coaching", "Weekly Performance Reviews", "Full Body Diagnostics"] },
      ]
    },
    { 
      duration: "6 Months",
      packs: [
        { name: "1 Pack", price: "£500", features: ["Performance Diagnostic", "2 Training Sessions/Week", "Email Support", "Monthly Reviews"] },
        { name: "2 Packs", price: "£900", features: ["Everything in 1 Pack", "4 Training Sessions/Week", "Periodized Nutrition Plan", "Bi-weekly Reviews"] },
        { name: "3 Packs (Complete)", price: "£1,125", features: ["Everything in 2 Packs", "Daily Training Sessions", "Comprehensive Psychology Program", "Weekly Reviews", "Quarterly Full Assessments"] },
      ]
    },
    { 
      duration: "12 Months",
      packs: [
        { name: "1 Pack", price: "£900", features: ["Performance Diagnostic", "2 Training Sessions/Week", "Email Support", "Monthly Reviews"] },
        { name: "2 Packs", price: "£1,620", features: ["Everything in 1 Pack", "4 Training Sessions/Week", "Year-round Nutrition Plan", "Bi-weekly Reviews"] },
        { name: "3 Packs (Complete)", price: "£2,025", features: ["Everything in 2 Packs", "Unlimited Training Sessions", "Year-round Psychology Support", "Weekly Reviews", "Quarterly Full Assessments", "Peak Performance Optimization"] },
      ]
    },
  ];

  const selectedPlan = plans.find(p => p.duration === selectedDuration);

  const nextPack = () => {
    if (selectedPlan) {
      setCurrentPackIndex((prev) => (prev + 1) % selectedPlan.packs.length);
    }
  };

  const prevPack = () => {
    if (selectedPlan) {
      setCurrentPackIndex((prev) => (prev - 1 + selectedPlan.packs.length) % selectedPlan.packs.length);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-6xl">
          <h1 className="text-5xl md:text-6xl font-bold text-center mb-4 text-primary">
            Elite Athletes Program
          </h1>
          <p className="text-center text-muted-foreground text-lg mb-12">
            Designed for competitive athletes seeking peak performance
          </p>

          {/* Hero Images */}
          <div className="grid md:grid-cols-2 gap-6 mb-16">
            <img src={eliteImg1} alt="Elite training" className="w-full h-64 object-cover rounded-lg" />
            <img src={eliteImg2} alt="Performance training" className="w-full h-64 object-cover rounded-lg" />
          </div>

          {!selectedDuration ? (
            /* Plan Selection */
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {plans.map((plan) => (
                <Card 
                  key={plan.duration}
                  className={`bg-card border-border cursor-pointer transition-all hover:border-primary ${
                    plan.duration === "3 Months" ? 'border-primary border-2' : ''
                  }`}
                  onClick={() => setSelectedDuration(plan.duration)}
                >
                  <CardContent className="p-6 text-center">
                    {plan.duration === "3 Months" && (
                      <Badge className="mb-4 bg-primary text-primary-foreground">Most Popular</Badge>
                    )}
                    <h3 className="text-2xl font-bold mb-4 text-foreground">{plan.duration}</h3>
                    <Button className="w-full">Select Plan</Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            /* Package Selection Carousel */
            <div>
              <Button 
                variant="outline" 
                onClick={() => setSelectedDuration(null)}
                className="mb-8"
              >
                ← Back to Plans
              </Button>

              <h2 className="text-3xl font-bold text-center mb-8 text-foreground">
                {selectedDuration} - Select Your Package
              </h2>

              {selectedPlan && (
                <div className="max-w-2xl mx-auto">
                  <div className="relative">
                    <Card className="bg-card border-primary border-2">
                      <CardContent className="p-8">
                        <div className="text-center mb-6">
                          <Badge className="mb-4 bg-primary text-primary-foreground">
                            {selectedPlan.packs[currentPackIndex].name}
                          </Badge>
                          <h3 className="text-4xl font-bold text-primary mb-2">
                            {selectedPlan.packs[currentPackIndex].price}
                          </h3>
                          <p className="text-muted-foreground">per {selectedDuration.toLowerCase()}</p>
                        </div>

                        <ul className="space-y-3 mb-8">
                          {selectedPlan.packs[currentPackIndex].features.map((feature, idx) => (
                            <li key={idx} className="flex items-center gap-2">
                              <div className="h-2 w-2 bg-primary rounded-full" />
                              <span className="text-foreground">{feature}</span>
                            </li>
                          ))}
                        </ul>

                        <Button className="w-full shadow-accent-glow" size="lg">
                          Add to Cart
                        </Button>
                      </CardContent>
                    </Card>

                    {/* Carousel Controls */}
                    <button
                      onClick={prevPack}
                      className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-16 bg-primary text-primary-foreground p-3 rounded-full hover:bg-primary/90"
                      aria-label="Previous package"
                    >
                      <ChevronLeft className="h-6 w-6" />
                    </button>
                    <button
                      onClick={nextPack}
                      className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-16 bg-primary text-primary-foreground p-3 rounded-full hover:bg-primary/90"
                      aria-label="Next package"
                    >
                      <ChevronRight className="h-6 w-6" />
                    </button>
                  </div>

                  {/* Package Indicators */}
                  <div className="flex justify-center gap-2 mt-6">
                    {selectedPlan.packs.map((_, idx) => (
                      <button
                        key={idx}
                        onClick={() => setCurrentPackIndex(idx)}
                        className={`h-2 w-2 rounded-full transition-all ${
                          idx === currentPackIndex ? 'bg-primary w-8' : 'bg-border'
                        }`}
                        aria-label={`Go to package ${idx + 1}`}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Who This Is For */}
          <Card className="bg-card border-border mt-16">
            <CardContent className="p-8">
              <h3 className="text-2xl font-bold mb-4 text-foreground">Who This Program Is For</h3>
              <ul className="space-y-2 text-muted-foreground">
                <li>• Competitive athletes in any sport</li>
                <li>• Athletes preparing for major competitions or events</li>
                <li>• Those seeking measurable performance improvements</li>
                <li>• Athletes committed to evidence-based training</li>
                <li>• Individuals ready to invest in their athletic future</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>

      <ScrollToTop />
      <Footer />
    </div>
  );
};

export default EliteAthletes;
