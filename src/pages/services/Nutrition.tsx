import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Target, TrendingUp, BarChart3, Apple, ShoppingCart } from "lucide-react";
import nutritionImage from "@/assets/services/nutrition.jpg";
import { Link } from "react-router-dom";
import { useCart } from "@/contexts/CartContext";
import { toast } from "sonner";
import { STRIPE_PRICES } from "@/lib/stripePrices";

const Nutrition = () => {
  const { addItem } = useCart();

  const handleAddToCart = (packType: string, duration: string, price: string) => {
    const priceId = STRIPE_PRICES.fitness[packType]?.[duration];
    if (!priceId) {
      toast.error("Price not found");
      return;
    }
    
    addItem({
      id: `nutrition-${packType.toLowerCase()}-${duration.toLowerCase().replace(" ", "-")}`,
      name: `Nutrition ${packType}`,
      price,
      duration,
      category: "nutrition",
      quantity: 1,
      priceId,
    });
    toast.success(`Nutrition ${packType} (${duration}) added to cart!`);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <div className="flex items-center gap-4 mb-6">
            <Apple className="h-12 w-12 text-primary" />
            <h1 className="text-5xl md:text-6xl font-bold text-foreground">
              Nutrition Coaching
            </h1>
          </div>
          
          <img 
            src={nutritionImage} 
            alt="Nutrition Coaching - Personalized meal planning" 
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
                  Personalized nutrition plans, including macro/micronutrient tracking, hydration strategies, and meal timing optimization tailored to your training schedule and goals.
                </p>
              </div>
              
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <TrendingUp className="h-6 w-6 text-primary" />
                  <h2 className="text-2xl font-bold text-foreground">Benefits in Sport</h2>
                </div>
                <p className="text-muted-foreground leading-relaxed">
                  Optimizes energy levels, accelerates recovery, and improves body composition. Proper nutrition ensures you have the fuel needed for high-intensity training and competition while supporting muscle repair and adaptation.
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
                  Sustained energy during games, faster recovery between sessions, and maximized training adaptations. Proper nutrition can mean the difference between hitting a wall mid-game and maintaining peak performance throughout.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Periodized Monthly Plans */}
          <div className="mb-6">
            <h2 className="text-3xl font-bold text-center mb-8 text-foreground">Periodized Monthly Plans</h2>
            <p className="text-center text-muted-foreground mb-8 max-w-3xl mx-auto">
              Structured monthly programs with professional guidance and continuous support. All plans include weekly 30-minute check-ups where we review your progress, send detailed notes, and modify your nutrition based on results. Long-term plans include in-person sessions for enhanced accountability and guidance.
            </p>
            
            <div className="grid md:grid-cols-3 gap-6">
              {/* 1-Pack - Nutrition Only */}
              <Card className="bg-card/50 border-border hover:border-primary/50 transition-colors">
                <CardContent className="p-6">
                  <h3 className="text-2xl font-bold mb-2 text-foreground">Nutrition</h3>
                  <div className="inline-block bg-primary/20 text-primary px-3 py-1 rounded-full text-sm font-semibold mb-4">
                    1-Pack
                  </div>
                  <p className="text-muted-foreground mb-4 text-sm">
                    Professional nutrition coaching with personalized meal plans tailored to your goals. Includes weekly 30-minute virtual check-ups, progress tracking, and dietary adjustments based on your results.
                  </p>
                  <ul className="text-sm text-muted-foreground mb-4 space-y-1">
                    <li>✓ Weekly 30-min check-ups</li>
                    <li>✓ Progress notes & adjustments</li>
                    <li>✓ 6-month: 1 in-person session/month</li>
                    <li>✓ 12-month: 2 in-person sessions/month</li>
                  </ul>
                  
                  <div className="space-y-2 mb-6">
                    <div className="flex justify-between items-center">
                      <span className="text-foreground">1 Month</span>
                      <div className="flex items-center gap-2">
                        <span className="text-primary font-bold">£65</span>
                        <Button size="sm" variant="outline" onClick={() => handleAddToCart("1-Pack", "1 Month", "£65")}>
                          <ShoppingCart className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-foreground">3 Months</span>
                      <div className="flex items-center gap-2">
                        <span className="text-primary font-bold">£175</span>
                        <Button size="sm" variant="outline" onClick={() => handleAddToCart("1-Pack", "3 Months", "£175")}>
                          <ShoppingCart className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-foreground">6 Months</span>
                      <div className="flex items-center gap-2">
                        <span className="text-primary font-bold">£320</span>
                        <Button size="sm" variant="outline" onClick={() => handleAddToCart("1-Pack", "6 Months", "£320")}>
                          <ShoppingCart className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-foreground">12 Months</span>
                      <div className="flex items-center gap-2">
                        <span className="text-primary font-bold">£620</span>
                        <Button size="sm" variant="outline" onClick={() => handleAddToCart("1-Pack", "12 Months", "£620")}>
                          <ShoppingCart className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* 2-Pack */}
              <Card className="bg-card border-primary border-2 relative">
                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                  <div className="bg-primary text-primary-foreground px-4 py-1 rounded-full text-sm font-semibold">
                    Most Popular
                  </div>
                </div>
                <CardContent className="p-6">
                  <h3 className="text-2xl font-bold mb-2 text-foreground">Nutrition + Training</h3>
                  <div className="inline-block bg-primary/20 text-primary px-3 py-1 rounded-full text-sm font-semibold mb-4">
                    2-Pack
                  </div>
                  <p className="text-muted-foreground mb-4 text-sm">
                    Combined nutrition and training program for comprehensive athletic development. Choose between Gym or Football training. Includes weekly check-ups for both nutrition and training progress with continuous optimization.
                  </p>
                  <ul className="text-sm text-muted-foreground mb-4 space-y-1">
                    <li>✓ Weekly 30-min check-ups</li>
                    <li>✓ Dual progress tracking</li>
                    <li>✓ 6-month: 1 in-person session/month</li>
                    <li>✓ 12-month: 2 in-person sessions/month</li>
                  </ul>
                  
                  <div className="space-y-2 mb-6">
                    <div className="flex justify-between items-center">
                      <span className="text-foreground">1 Month</span>
                      <div className="flex items-center gap-2">
                        <span className="text-primary font-bold">£110</span>
                        <Button size="sm" variant="outline" onClick={() => handleAddToCart("2-Pack", "1 Month", "£110")}>
                          <ShoppingCart className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-foreground">3 Months</span>
                      <div className="flex items-center gap-2">
                        <span className="text-primary font-bold">£295</span>
                        <Button size="sm" variant="outline" onClick={() => handleAddToCart("2-Pack", "3 Months", "£295")}>
                          <ShoppingCart className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-foreground">6 Months</span>
                      <div className="flex items-center gap-2">
                        <span className="text-primary font-bold">£545</span>
                        <Button size="sm" variant="outline" onClick={() => handleAddToCart("2-Pack", "6 Months", "£545")}>
                          <ShoppingCart className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-foreground">12 Months</span>
                      <div className="flex items-center gap-2">
                        <span className="text-primary font-bold">£1050</span>
                        <Button size="sm" variant="outline" onClick={() => handleAddToCart("2-Pack", "12 Months", "£1050")}>
                          <ShoppingCart className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* 3-Pack */}
              <Card className="bg-card/50 border-border hover:border-primary/50 transition-colors">
                <CardContent className="p-6">
                  <h3 className="text-2xl font-bold mb-2 text-foreground">Complete Package</h3>
                  <div className="inline-block bg-primary/20 text-primary px-3 py-1 rounded-full text-sm font-semibold mb-4">
                    3-Pack
                  </div>
                  <p className="text-muted-foreground mb-4 text-sm">
                    All-inclusive program combining Football Training, Gym Training, and Nutrition for total athletic transformation. Weekly check-ups across all three pillars ensure synchronized progress and peak performance development.
                  </p>
                  <ul className="text-sm text-muted-foreground mb-4 space-y-1">
                    <li>✓ Weekly 30-min check-ups</li>
                    <li>✓ Comprehensive tracking</li>
                    <li>✓ 6-month: 1 in-person session/month</li>
                    <li>✓ 12-month: 2 in-person sessions/month</li>
                  </ul>
                  
                  <div className="space-y-2 mb-6">
                    <div className="flex justify-between items-center">
                      <span className="text-foreground">1 Month</span>
                      <div className="flex items-center gap-2">
                        <span className="text-primary font-bold">£130</span>
                        <Button size="sm" variant="outline" onClick={() => handleAddToCart("3-Pack", "1 Month", "£130")}>
                          <ShoppingCart className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-foreground">3 Months</span>
                      <div className="flex items-center gap-2">
                        <span className="text-primary font-bold">£370</span>
                        <Button size="sm" variant="outline" onClick={() => handleAddToCart("3-Pack", "3 Months", "£370")}>
                          <ShoppingCart className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-foreground">6 Months</span>
                      <div className="flex items-center gap-2">
                        <span className="text-primary font-bold">£680</span>
                        <Button size="sm" variant="outline" onClick={() => handleAddToCart("3-Pack", "6 Months", "£680")}>
                          <ShoppingCart className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-foreground">12 Months</span>
                      <div className="flex items-center gap-2">
                        <span className="text-primary font-bold">£1200</span>
                        <Button size="sm" variant="outline" onClick={() => handleAddToCart("3-Pack", "12 Months", "£1200")}>
                          <ShoppingCart className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="mt-6 bg-card/50 rounded-lg p-6 border border-border">
              <h4 className="font-semibold text-foreground mb-3">What's Included in In-Person Sessions:</h4>
              <ul className="text-sm text-muted-foreground space-y-2">
                <li>• <span className="font-semibold text-foreground">Technique Check:</span> Detailed form analysis and corrections</li>
                <li>• <span className="font-semibold text-foreground">Performance Testing:</span> Measure progress with objective metrics</li>
                <li>• <span className="font-semibold text-foreground">Motivation Boost:</span> Face-to-face accountability and encouragement</li>
                <li>• <span className="font-semibold text-foreground">Elite Feedback:</span> Professional insights you can only get in person</li>
              </ul>
            </div>
          </div>

          {/* CTA */}
          <Card className="bg-card/50 border-border">
            <CardContent className="p-6 text-center">
              <p className="text-muted-foreground">
                Not sure which plan is right for you?{" "}
                <Link to="/" className="text-primary hover:underline font-semibold">
                  Take our questionnaire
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

export default Nutrition;