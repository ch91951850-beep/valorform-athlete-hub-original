import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Target, TrendingUp, BarChart3, Dumbbell, ShoppingCart } from "lucide-react";
import gymTrainingImage from "@/assets/services/gym-training.jpg";
import { Link } from "react-router-dom";
import { useCart } from "@/contexts/CartContext";
import { toast } from "sonner";
import { STRIPE_PRICES } from "@/lib/stripePrices";

const GymTraining = () => {
  const { addItem } = useCart();

  const handleAddToCart = (packType: string, duration: string, price: string) => {
    const priceId = STRIPE_PRICES.fitness[packType]?.[duration];
    if (!priceId) {
      toast.error("Price not found");
      return;
    }
    
    addItem({
      id: `gym-${packType.toLowerCase()}-${duration.toLowerCase().replace(" ", "-")}`,
      name: `Gym Training ${packType}`,
      price,
      duration,
      category: "fitness",
      quantity: 1,
      priceId,
    });
    toast.success(`Gym Training ${packType} (${duration}) added to cart!`);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <div className="flex items-center gap-4 mb-6">
            <Dumbbell className="h-12 w-12 text-primary" />
            <h1 className="text-5xl md:text-6xl font-bold text-foreground">
              Gym Training
            </h1>
          </div>
          
          <img 
            src={gymTrainingImage} 
            alt="Gym Training - Strength and conditioning" 
            className="w-full h-64 object-cover rounded-lg mb-8 shadow-lg"
          />
          
          <Card className="bg-card border-border mb-8">
            <CardContent className="p-8 space-y-8">
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <div className="bg-primary/10 p-2 rounded-lg">
                    <Target className="h-6 w-6 text-primary" />
                  </div>
                  <h2 className="text-2xl font-bold text-foreground">What It Is</h2>
                </div>
                <p className="text-muted-foreground leading-relaxed">
                  Comprehensive strength, power, and conditioning workouts designed specifically for athletic performance. Programs include resistance training, plyometrics, Olympic lifts, and functional movements tailored to your sport and goals.
                </p>
              </div>
              
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <TrendingUp className="h-6 w-6 text-primary" />
                  <h2 className="text-2xl font-bold text-foreground">Benefits in Sport</h2>
                </div>
                <p className="text-muted-foreground leading-relaxed">
                  Builds muscle, improves explosiveness, enhances stability, and reduces injury risk. Systematic strength training creates a robust physical foundation that supports all athletic movements and protects against common sports injuries.
                </p>
              </div>
              
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <div className="bg-primary/10 p-2 rounded-lg">
                    <BarChart3 className="h-6 w-6 text-primary" />
                  </div>
                  <h2 className="text-2xl font-bold text-foreground">Performance Impact</h2>
                </div>
                <p className="text-muted-foreground leading-relaxed">
                  Stronger accelerations, better tackling and contact situations, improved jumping ability, and overall physical dominance on the field. Athletes with superior strength can outmuscle opponents and maintain performance late in games.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Periodized Monthly Plans */}
          <Card className="bg-card border-primary/50 border-2 mb-6">
            <CardContent className="p-8">
              <h2 className="text-2xl font-bold mb-6 text-foreground">Periodized Monthly Plans</h2>
              <p className="text-muted-foreground mb-6">
                Professional gym training programs with structured progression and continuous support. All plans include weekly 30-minute check-ups where we review your training, send detailed notes, and adjust loads based on your progress and recovery. Long-term plans include in-person sessions for technique refinement and performance testing.
              </p>
              
              <div className="grid md:grid-cols-3 gap-6 mb-6">
                {/* 1-Pack - Gym Only */}
                <Card className="bg-background/50 border-border">
                  <CardContent className="p-6">
                    <h3 className="text-xl font-bold mb-2 text-foreground">Gym Training</h3>
                    <div className="inline-block bg-primary/20 text-primary px-3 py-1 rounded-full text-sm font-semibold mb-3">
                      1-Pack
                    </div>
                    <p className="text-sm text-muted-foreground mb-4">
                      Structured strength and conditioning with weekly check-ups and progressive load adjustments.
                    </p>
                    <ul className="text-xs text-muted-foreground mb-4 space-y-1">
                      <li>✓ Weekly 30-min check-ups</li>
                      <li>✓ Load adjustments</li>
                      <li>✓ 6mo: 1 in-person/month</li>
                      <li>✓ 12mo: 2 in-person/month</li>
                    </ul>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-foreground">1 Month</span>
                        <div className="flex items-center gap-2">
                          <span className="text-primary font-bold">£65</span>
                          <Button size="sm" variant="outline" onClick={() => handleAddToCart("1-Pack", "1 Month", "£65")}>
                            <ShoppingCart className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-foreground">3 Months</span>
                        <div className="flex items-center gap-2">
                          <span className="text-primary font-bold">£175</span>
                          <Button size="sm" variant="outline" onClick={() => handleAddToCart("1-Pack", "3 Months", "£175")}>
                            <ShoppingCart className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-foreground">6 Months</span>
                        <div className="flex items-center gap-2">
                          <span className="text-primary font-bold">£320</span>
                          <Button size="sm" variant="outline" onClick={() => handleAddToCart("1-Pack", "6 Months", "£320")}>
                            <ShoppingCart className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-foreground">12 Months</span>
                        <div className="flex items-center gap-2">
                          <span className="text-primary font-bold">£620</span>
                          <Button size="sm" variant="outline" onClick={() => handleAddToCart("1-Pack", "12 Months", "£620")}>
                            <ShoppingCart className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* 2-Pack */}
                <Card className="bg-background/50 border-primary border-2">
                  <CardContent className="p-6">
                    <h3 className="text-xl font-bold mb-2 text-foreground">Gym + One More</h3>
                    <div className="inline-block bg-primary/20 text-primary px-3 py-1 rounded-full text-sm font-semibold mb-3">
                      2-Pack
                    </div>
                    <p className="text-sm text-muted-foreground mb-4">
                      Combine gym training with either Football or Nutrition for comprehensive development.
                    </p>
                    <ul className="text-xs text-muted-foreground mb-4 space-y-1">
                      <li>✓ Weekly 30-min check-ups</li>
                      <li>✓ Dual progress tracking</li>
                      <li>✓ 6mo: 1 in-person/month</li>
                      <li>✓ 12mo: 2 in-person/month</li>
                    </ul>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-foreground">1 Month</span>
                        <div className="flex items-center gap-2">
                          <span className="text-primary font-bold">£110</span>
                          <Button size="sm" variant="outline" onClick={() => handleAddToCart("2-Pack", "1 Month", "£110")}>
                            <ShoppingCart className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-foreground">3 Months</span>
                        <div className="flex items-center gap-2">
                          <span className="text-primary font-bold">£295</span>
                          <Button size="sm" variant="outline" onClick={() => handleAddToCart("2-Pack", "3 Months", "£295")}>
                            <ShoppingCart className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-foreground">6 Months</span>
                        <div className="flex items-center gap-2">
                          <span className="text-primary font-bold">£545</span>
                          <Button size="sm" variant="outline" onClick={() => handleAddToCart("2-Pack", "6 Months", "£545")}>
                            <ShoppingCart className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-foreground">12 Months</span>
                        <div className="flex items-center gap-2">
                          <span className="text-primary font-bold">£1050</span>
                          <Button size="sm" variant="outline" onClick={() => handleAddToCart("2-Pack", "12 Months", "£1050")}>
                            <ShoppingCart className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* 3-Pack */}
                <Card className="bg-background/50 border-border">
                  <CardContent className="p-6">
                    <h3 className="text-xl font-bold mb-2 text-foreground">Complete Package</h3>
                    <div className="inline-block bg-primary/20 text-primary px-3 py-1 rounded-full text-sm font-semibold mb-3">
                      3-Pack
                    </div>
                    <p className="text-sm text-muted-foreground mb-4">
                      Full training ecosystem: Gym, Football, and Nutrition for total athletic transformation.
                    </p>
                    <ul className="text-xs text-muted-foreground mb-4 space-y-1">
                      <li>✓ Weekly 30-min check-ups</li>
                      <li>✓ Complete tracking</li>
                      <li>✓ 6mo: 1 in-person/month</li>
                      <li>✓ 12mo: 2 in-person/month</li>
                    </ul>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-foreground">1 Month</span>
                        <div className="flex items-center gap-2">
                          <span className="text-primary font-bold">£130</span>
                          <Button size="sm" variant="outline" onClick={() => handleAddToCart("3-Pack", "1 Month", "£130")}>
                            <ShoppingCart className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-foreground">3 Months</span>
                        <div className="flex items-center gap-2">
                          <span className="text-primary font-bold">£370</span>
                          <Button size="sm" variant="outline" onClick={() => handleAddToCart("3-Pack", "3 Months", "£370")}>
                            <ShoppingCart className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-foreground">6 Months</span>
                        <div className="flex items-center gap-2">
                          <span className="text-primary font-bold">£680</span>
                          <Button size="sm" variant="outline" onClick={() => handleAddToCart("3-Pack", "6 Months", "£680")}>
                            <ShoppingCart className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-foreground">12 Months</span>
                        <div className="flex items-center gap-2">
                          <span className="text-primary font-bold">£1200</span>
                          <Button size="sm" variant="outline" onClick={() => handleAddToCart("3-Pack", "12 Months", "£1200")}>
                            <ShoppingCart className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="bg-card/50 rounded-lg p-6 border border-border">
                <h4 className="font-semibold text-foreground mb-3">In-Person Session Benefits (6 & 12 Month Plans):</h4>
                <ul className="text-sm text-muted-foreground space-y-2">
                  <li>• <span className="font-semibold text-foreground">Technique Check:</span> Hands-on form corrections and movement optimization</li>
                  <li>• <span className="font-semibold text-foreground">Performance Testing:</span> Strength assessments and progress benchmarks</li>
                  <li>• <span className="font-semibold text-foreground">Motivation:</span> Personal accountability and goal reinforcement</li>
                  <li>• <span className="font-semibold text-foreground">Elite Feedback:</span> Real-time coaching insights you can't get remotely</li>
                </ul>
              </div>
            </CardContent>
          </Card>

          {/* CTA */}
          <Card className="bg-card/50 border-border">
            <CardContent className="p-6 text-center">
              <p className="text-muted-foreground">
                Ready to build strength?{" "}
                <Link to="/" className="text-primary hover:underline font-semibold">
                  Get started now
                </Link>
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      <ScrollToTop />
      <Footer />
    </div>
  );
};

export default GymTraining;