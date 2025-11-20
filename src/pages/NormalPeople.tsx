import { useState } from "react";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ChevronLeft, ChevronRight } from "lucide-react";
import normalImg1 from "@/assets/normal-training-1.jpg";
import normalImg2 from "@/assets/normal-training-2.jpg";

const NormalPeople = () => {
  const [selectedDuration, setSelectedDuration] = useState<string | null>(null);
  const [currentPackIndex, setCurrentPackIndex] = useState(0);

  const plans = [
    { 
      duration: "1 Month",
      packs: [
        { name: "1 Pack", price: "£30", features: ["Fitness Assessment", "1 Training Session/Week", "Email Support"] },
        { name: "2 Packs", price: "£51", features: ["Everything in 1 Pack", "2 Training Sessions/Week", "Basic Nutrition Tips"] },
        { name: "3 Packs (Complete)", price: "£67.50", features: ["Everything in 2 Packs", "3 Training Sessions/Week", "Nutrition Guidance", "Fitness Tracking"] },
      ]
    },
    { 
      duration: "3 Months",
      packs: [
        { name: "1 Pack", price: "£80", features: ["Fitness Assessment", "1 Training Session/Week", "Email Support", "Monthly Check-in"] },
        { name: "2 Packs", price: "£136", features: ["Everything in 1 Pack", "2 Training Sessions/Week", "Nutrition Plan", "Progress Photos"] },
        { name: "3 Packs (Complete)", price: "£180", features: ["Everything in 2 Packs", "3 Training Sessions/Week", "Comprehensive Nutrition Plan", "Weekly Check-ins", "Habit Coaching"] },
      ]
    },
    { 
      duration: "6 Months",
      packs: [
        { name: "1 Pack", price: "£150", features: ["Fitness Assessment", "1 Training Session/Week", "Email Support", "Monthly Reviews"] },
        { name: "2 Packs", price: "£255", features: ["Everything in 1 Pack", "2 Training Sessions/Week", "Seasonal Nutrition Plan", "Bi-weekly Check-ins"] },
        { name: "3 Packs (Complete)", price: "£300", features: ["Everything in 2 Packs", "3 Training Sessions/Week", "Full Nutrition Support", "Weekly Check-ins", "Lifestyle Coaching"] },
      ]
    },
    { 
      duration: "12 Months",
      packs: [
        { name: "1 Pack", price: "£280", features: ["Fitness Assessment", "1 Training Session/Week", "Email Support", "Monthly Reviews"] },
        { name: "2 Packs", price: "£476", features: ["Everything in 1 Pack", "2 Training Sessions/Week", "Year-round Nutrition Plan", "Bi-weekly Check-ins"] },
        { name: "3 Packs (Complete)", price: "£560", features: ["Everything in 2 Packs", "3 Training Sessions/Week", "Complete Nutrition Support", "Weekly Check-ins", "Quarterly Assessments", "Lifestyle Transformation"] },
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
          <h1 className="text-5xl md:text-6xl font-bold text-center mb-4 text-foreground">
            Fitness Enthusiasts Program
          </h1>
          <p className="text-center text-muted-foreground text-lg mb-12">
            Build sustainable health and fitness habits
          </p>

          {/* Hero Images */}
          <div className="grid md:grid-cols-2 gap-6 mb-16">
            <img src={normalImg1} alt="Group fitness training" className="w-full h-64 object-cover rounded-lg" />
            <img src={normalImg2} alt="Outdoor training" className="w-full h-64 object-cover rounded-lg" />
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
                <li>• Anyone looking to improve their fitness and health</li>
                <li>• Beginners starting their fitness journey</li>
                <li>• Those wanting to build sustainable exercise habits</li>
                <li>• People seeking guidance and accountability</li>
                <li>• Individuals ready to invest in their wellbeing</li>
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

export default NormalPeople;
