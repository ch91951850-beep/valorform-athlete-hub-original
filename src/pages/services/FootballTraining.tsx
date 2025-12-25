import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Target, TrendingUp, BarChart3, CircleDot, ShoppingCart } from "lucide-react";
import footballTrainingImage from "@/assets/services/football-training.jpg";
import { Link } from "react-router-dom";
import { Questionnaire } from "@/components/Questionnaire";
import { useState } from "react";
import { useCart } from "@/contexts/CartContext";
import { toast } from "sonner";
import { FOOTBALL_SESSION_PRICES, STRIPE_PRICES } from "@/lib/stripePrices";

const FootballTraining = () => {
  const [questionnaireOpen, setQuestionnaireOpen] = useState(false);
  const { addItem } = useCart();

  const handleAddSessionToCart = (sessionType: string, price: string, priceKey: string) => {
    const priceId = FOOTBALL_SESSION_PRICES[priceKey];
    if (!priceId) {
      toast.error("Price not found");
      return;
    }
    
    addItem({
      id: `football-session-${priceKey}`,
      name: `Football ${sessionType}`,
      price,
      duration: "Single Session",
      category: "football",
      quantity: 1,
      priceId,
    });
    toast.success(`Football ${sessionType} added to cart!`);
  };

  const handleAddPlanToCart = (packType: string, duration: string, price: string) => {
    const priceId = STRIPE_PRICES.football[packType]?.[duration];
    if (!priceId) {
      toast.error("Price not found");
      return;
    }
    
    addItem({
      id: `football-${packType.toLowerCase()}-${duration.toLowerCase().replace(" ", "-")}`,
      name: `Football ${packType}`,
      price,
      duration,
      category: "football",
      quantity: 1,
      priceId,
    });
    toast.success(`Football ${packType} (${duration}) added to cart!`);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <Questionnaire open={questionnaireOpen} onOpenChange={setQuestionnaireOpen} />
      
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <div className="flex items-center gap-4 mb-6">
            <CircleDot className="h-12 w-12 text-primary" />
            <h1 className="text-5xl md:text-6xl font-bold text-foreground">
              Football Training
            </h1>
          </div>
          
          <img 
            src={footballTrainingImage} 
            alt="Football Training - Sport-specific sessions" 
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
                  Field-based sessions targeting technical skills, tactics, and game intelligence. Comprehensive football-specific training that develops all aspects of your game from ball control to tactical awareness.
                </p>
              </div>
              
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <TrendingUp className="h-6 w-6 text-primary" />
                  <h2 className="text-2xl font-bold text-foreground">Benefits in Sport</h2>
                </div>
                <p className="text-muted-foreground leading-relaxed">
                  Enhances passing, shooting, dribbling, positioning, and tactical awareness. Focused training on football-specific skills ensures you develop the technical abilities and game understanding needed to excel on the pitch.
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
                  Players move smarter, make faster decisions, and execute techniques effectively during games. Improved technical skills and tactical understanding translate directly to better performance in matches.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Football Training Programs - Session Packs */}
          <Card className="bg-card border-primary/50 border-2 mb-6">
            <CardContent className="p-8">
              <h2 className="text-2xl font-bold mb-4 text-foreground">Football Training Sessions</h2>
              <p className="text-muted-foreground mb-6">
                Personalized 1-on-1 football coaching tailored to your goals. Training focuses on what you want to improve, combined with my professional suggestions to maximize your development. Available as solo sessions or train with a partner/group for better value.
              </p>
              
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <div className="bg-background/50 rounded-lg p-4 text-center border border-border">
                  <h4 className="font-semibold text-foreground mb-1">Solo Athlete</h4>
                  <p className="text-xl font-bold text-primary mb-3">£35/session</p>
                  <Button 
                    size="sm" 
                    onClick={() => handleAddSessionToCart("Solo Session", "£35", "solo-session")}
                    className="w-full"
                  >
                    <ShoppingCart className="h-4 w-4 mr-2" />
                    Add to Cart
                  </Button>
                </div>
                <div className="bg-background/50 rounded-lg p-4 text-center border border-border">
                  <h4 className="font-semibold text-foreground mb-1">Dual Force (2)</h4>
                  <p className="text-xl font-bold text-primary mb-3">£50/session</p>
                  <Button 
                    size="sm" 
                    onClick={() => handleAddSessionToCart("Dual Force Session", "£50", "dual-force-session")}
                    className="w-full"
                  >
                    <ShoppingCart className="h-4 w-4 mr-2" />
                    Add to Cart
                  </Button>
                </div>
                <div className="bg-background/50 rounded-lg p-4 text-center border border-border">
                  <h4 className="font-semibold text-foreground mb-1">Elite Trio (3)</h4>
                  <p className="text-xl font-bold text-primary mb-3">£60/session</p>
                  <Button 
                    size="sm" 
                    onClick={() => handleAddSessionToCart("Elite Trio Session", "£60", "elite-trio-session")}
                    className="w-full"
                  >
                    <ShoppingCart className="h-4 w-4 mr-2" />
                    Add to Cart
                  </Button>
                </div>
                <div className="bg-background/50 rounded-lg p-4 text-center border border-border">
                  <h4 className="font-semibold text-foreground mb-1">Striker Special</h4>
                  <p className="text-xl font-bold text-primary mb-3">£65/session</p>
                  <Button 
                    size="sm" 
                    onClick={() => handleAddSessionToCart("Striker Session", "£65", "striker-session")}
                    className="w-full"
                  >
                    <ShoppingCart className="h-4 w-4 mr-2" />
                    Add to Cart
                  </Button>
                </div>
              </div>
              
              <Button 
                asChild
                className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                size="lg"
              >
                <Link to="/categories/football-training">
                  View All Pricing & Packs
                </Link>
              </Button>
            </CardContent>
          </Card>

          {/* Periodized Monthly Plans */}
          <Card className="bg-card border-border mb-6">
            <CardContent className="p-8">
              <h2 className="text-2xl font-bold mb-4 text-foreground">Periodized Monthly Plans</h2>
              <p className="text-muted-foreground mb-6">
                Comprehensive monthly programs with continuous support and professional guidance. All plans include weekly 30-minute check-ups where we review your progress, send detailed notes, and modify training loads based on your development. Long-term plans include monthly in-person sessions for enhanced performance optimization.
              </p>
              
              <div className="grid md:grid-cols-3 gap-6 mb-6">
                {/* 1-Pack - Football Only */}
                <Card className="bg-background/50 border-border">
                  <CardContent className="p-6">
                    <h3 className="text-xl font-bold mb-2 text-foreground">Football Training</h3>
                    <div className="inline-block bg-primary/20 text-primary px-3 py-1 rounded-full text-sm font-semibold mb-3">
                      1-Pack
                    </div>
                    <p className="text-sm text-muted-foreground mb-4">
                      Focused football-specific training with weekly progress reviews and tactical adjustments.
                    </p>
                    <ul className="text-xs text-muted-foreground mb-4 space-y-1">
                      <li>✓ Weekly 30-min check-ups</li>
                      <li>✓ Training load adjustments</li>
                      <li>✓ 6mo: 1 in-person/month</li>
                      <li>✓ 12mo: 2 in-person/month</li>
                    </ul>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-foreground">1 Month</span>
                        <div className="flex items-center gap-2">
                          <span className="text-primary font-bold">£150</span>
                          <Button size="sm" variant="outline" onClick={() => handleAddPlanToCart("1-Pack", "1 Month", "£150")}>
                            <ShoppingCart className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-foreground">3 Months</span>
                        <div className="flex items-center gap-2">
                          <span className="text-primary font-bold">£405</span>
                          <Button size="sm" variant="outline" onClick={() => handleAddPlanToCart("1-Pack", "3 Months", "£405")}>
                            <ShoppingCart className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-foreground">6 Months</span>
                        <div className="flex items-center gap-2">
                          <span className="text-primary font-bold">£765</span>
                          <Button size="sm" variant="outline" onClick={() => handleAddPlanToCart("1-Pack", "6 Months", "£765")}>
                            <ShoppingCart className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-foreground">12 Months</span>
                        <div className="flex items-center gap-2">
                          <span className="text-primary font-bold">£1440</span>
                          <Button size="sm" variant="outline" onClick={() => handleAddPlanToCart("1-Pack", "12 Months", "£1440")}>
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
                    <h3 className="text-xl font-bold mb-2 text-foreground">Football + One More</h3>
                    <div className="inline-block bg-primary/20 text-primary px-3 py-1 rounded-full text-sm font-semibold mb-3">
                      2-Pack
                    </div>
                    <p className="text-sm text-muted-foreground mb-4">
                      Combine football training with either Gym or Nutrition for enhanced performance development.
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
                          <span className="text-primary font-bold">£250</span>
                          <Button size="sm" variant="outline" onClick={() => handleAddPlanToCart("2-Pack", "1 Month", "£250")}>
                            <ShoppingCart className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-foreground">3 Months</span>
                        <div className="flex items-center gap-2">
                          <span className="text-primary font-bold">£675</span>
                          <Button size="sm" variant="outline" onClick={() => handleAddPlanToCart("2-Pack", "3 Months", "£675")}>
                            <ShoppingCart className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-foreground">6 Months</span>
                        <div className="flex items-center gap-2">
                          <span className="text-primary font-bold">£1275</span>
                          <Button size="sm" variant="outline" onClick={() => handleAddPlanToCart("2-Pack", "6 Months", "£1275")}>
                            <ShoppingCart className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-foreground">12 Months</span>
                        <div className="flex items-center gap-2">
                          <span className="text-primary font-bold">£2400</span>
                          <Button size="sm" variant="outline" onClick={() => handleAddPlanToCart("2-Pack", "12 Months", "£2400")}>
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
                      Total athlete development: Football, Gym, and Nutrition for maximum performance gains.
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
                          <span className="text-primary font-bold">£350</span>
                          <Button size="sm" variant="outline" onClick={() => handleAddPlanToCart("3-Pack", "1 Month", "£350")}>
                            <ShoppingCart className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-foreground">3 Months</span>
                        <div className="flex items-center gap-2">
                          <span className="text-primary font-bold">£945</span>
                          <Button size="sm" variant="outline" onClick={() => handleAddPlanToCart("3-Pack", "3 Months", "£945")}>
                            <ShoppingCart className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-foreground">6 Months</span>
                        <div className="flex items-center gap-2">
                          <span className="text-primary font-bold">£1785</span>
                          <Button size="sm" variant="outline" onClick={() => handleAddPlanToCart("3-Pack", "6 Months", "£1785")}>
                            <ShoppingCart className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-foreground">12 Months</span>
                        <div className="flex items-center gap-2">
                          <span className="text-primary font-bold">£3360</span>
                          <Button size="sm" variant="outline" onClick={() => handleAddPlanToCart("3-Pack", "12 Months", "£3360")}>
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
                  <li>• <span className="font-semibold text-foreground">Technique Check:</span> On-field analysis and technical corrections</li>
                  <li>• <span className="font-semibold text-foreground">Performance Testing:</span> Speed, agility, and skill assessments</li>
                  <li>• <span className="font-semibold text-foreground">Motivation Boost:</span> Personal connection and accountability</li>
                  <li>• <span className="font-semibold text-foreground">Elite Feedback:</span> Professional insights from live observation</li>
                </ul>
              </div>
            </CardContent>
          </Card>

          {/* CTA */}
          <Card className="bg-card/50 border-border">
            <CardContent className="p-6 text-center">
              <p className="text-muted-foreground">
                Need Team Training Plans?{" "}
                <Link to="/view-plans" className="text-primary hover:underline font-semibold">
                  View team options
                </Link>
              </p>
            </CardContent>
          </Card>

          {/* Bottom CTA */}
          <Card className="bg-card/50 border-border mt-6">
            <CardContent className="p-6 text-center">
              <p className="text-muted-foreground">
                Not sure which program is right for you?{" "}
                <button 
                  onClick={() => setQuestionnaireOpen(true)}
                  className="text-primary hover:underline font-semibold cursor-pointer bg-transparent border-none p-0"
                >
                  Take our questionnaire
                </button>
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

export default FootballTraining;