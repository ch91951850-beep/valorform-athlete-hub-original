import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link } from "react-router-dom";
import { Check } from "lucide-react";

const ViewPlans = () => {
  const fitnessPlans = [
    { duration: "1 Month", pack1: "£30", pack2: "£51", pack3: "£67.50" },
    { duration: "3 Months", pack1: "£80", pack2: "£136", pack3: "£180", popular: true },
    { duration: "6 Months", pack1: "£150", pack2: "£255", pack3: "£300" },
    { duration: "12 Months", pack1: "£280", pack2: "£476", pack3: "£560" },
  ];

  const elitePlans = [
    { duration: "1 Month", pack1: "£100", pack2: "£180", pack3: "£225" },
    { duration: "3 Months", pack1: "£270", pack2: "£486", pack3: "£600", popular: true },
    { duration: "6 Months", pack1: "£500", pack2: "£900", pack3: "£1,125" },
    { duration: "12 Months", pack1: "£900", pack2: "£1,620", pack3: "£2,025" },
  ];

  const footballPlans = [
    { duration: "1 Month", price: "£80" },
    { duration: "3 Months", price: "£150", popular: true },
    { duration: "6 Months", price: "£350" },
    { duration: "12 Months", price: "£700" },
  ];

  const teamPlans = [
    { type: "1 Training", price: "£210" },
    { type: "1 Evaluation", price: "£280" },
    { type: "1 Month", price: "£600", popular: true },
    { type: "3 Months", price: "£1,600" },
    { type: "6 Months", price: "£3,200" },
    { type: "12 Months", price: "£6,000" },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-7xl">
          <h1 className="text-5xl md:text-6xl font-bold text-center mb-4 text-foreground">
            Choose Your Plan
          </h1>
          <p className="text-center text-muted-foreground text-lg mb-16">
            Select the program that matches your goals and commitment level
          </p>

          {/* Fitness Enthusiast Plans */}
          <div className="mb-20">
            <div className="text-center mb-8">
              <h2 className="text-4xl font-bold text-primary mb-2">Fitness Enthusiast</h2>
              <p className="text-muted-foreground">Build a healthier, stronger you</p>
            </div>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
              {fitnessPlans.map((plan) => (
                <Card key={plan.duration} className={`bg-card border-border ${plan.popular ? 'border-primary border-2' : ''} relative overflow-hidden`}>
                  {plan.popular && (
                    <Badge className="absolute top-4 right-4 bg-primary text-primary-foreground">
                      Most Popular
                    </Badge>
                  )}
                  <CardHeader>
                    <CardTitle className="text-xl text-foreground">{plan.duration}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-3 gap-4">
                      <div className="text-center">
                        <p className="text-sm text-muted-foreground mb-2">1 Pack</p>
                        <p className="text-2xl font-bold text-foreground">{plan.pack1}</p>
                      </div>
                      <div className="text-center">
                        <p className="text-sm text-muted-foreground mb-2">2 Packs</p>
                        <p className="text-2xl font-bold text-foreground">{plan.pack2}</p>
                      </div>
                      <div className="text-center">
                        <p className="text-sm text-muted-foreground mb-2">3 Packs</p>
                        <p className="text-2xl font-bold text-primary">{plan.pack3}</p>
                      </div>
                    </div>
                    <Link to="/categories/normal-people">
                      <Button className="w-full mt-6 shadow-accent-glow">
                        View Details
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Elite Athletes Plans */}
          <div className="mb-20">
            <div className="text-center mb-8">
              <h2 className="text-4xl font-bold text-primary mb-2">Elite Athletes</h2>
              <p className="text-muted-foreground">Maximum performance optimization</p>
            </div>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
              {elitePlans.map((plan) => (
                <Card key={plan.duration} className={`bg-card border-border ${plan.popular ? 'border-primary border-2' : ''} relative overflow-hidden`}>
                  {plan.popular && (
                    <Badge className="absolute top-4 right-4 bg-primary text-primary-foreground">
                      Most Popular
                    </Badge>
                  )}
                  <CardHeader>
                    <CardTitle className="text-xl text-foreground">{plan.duration}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-3 gap-4">
                      <div className="text-center">
                        <p className="text-sm text-muted-foreground mb-2">1 Pack</p>
                        <p className="text-2xl font-bold text-foreground">{plan.pack1}</p>
                      </div>
                      <div className="text-center">
                        <p className="text-sm text-muted-foreground mb-2">2 Packs</p>
                        <p className="text-2xl font-bold text-foreground">{plan.pack2}</p>
                      </div>
                      <div className="text-center">
                        <p className="text-sm text-muted-foreground mb-2">3 Packs</p>
                        <p className="text-2xl font-bold text-primary">{plan.pack3}</p>
                      </div>
                    </div>
                    <Link to="/categories/elite-athletes">
                      <Button className="w-full mt-6 shadow-accent-glow">
                        View Details
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Football Training Plans */}
          <div className="mb-20">
            <div className="text-center mb-8">
              <h2 className="text-4xl font-bold text-primary mb-2">Football / Soccer Training</h2>
              <p className="text-muted-foreground">Sport-specific training programs</p>
            </div>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
              {footballPlans.map((plan) => (
                <Card key={plan.duration} className={`bg-card border-border ${plan.popular ? 'border-primary border-2' : ''} relative overflow-hidden`}>
                  {plan.popular && (
                    <Badge className="absolute top-4 right-4 bg-primary text-primary-foreground">
                      Most Popular
                    </Badge>
                  )}
                  <CardHeader>
                    <CardTitle className="text-xl text-foreground">{plan.duration}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-center mb-4">
                      <p className="text-3xl font-bold text-primary">{plan.price}</p>
                    </div>
                    <Link to="/categories/football-training">
                      <Button className="w-full shadow-accent-glow">
                        View Details
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              ))}
            </div>
            
            <div className="mt-8 max-w-2xl mx-auto">
              <Card className="bg-card border-border">
                <CardContent className="p-6">
                  <h3 className="text-lg font-bold mb-4 text-foreground text-center">Individual Sessions</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center">
                      <p className="text-sm text-muted-foreground mb-1">1 Training</p>
                      <p className="text-2xl font-bold text-primary">£20</p>
                    </div>
                    <div className="text-center">
                      <p className="text-sm text-muted-foreground mb-1">1 Evaluation</p>
                      <p className="text-2xl font-bold text-primary">£15</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Team Training Plans */}
          <div className="mb-20">
            <div className="text-center mb-8">
              <h2 className="text-4xl font-bold text-primary mb-2">Team Training</h2>
              <p className="text-muted-foreground">Group sessions and team development</p>
            </div>
            
            <div className="grid md:grid-cols-3 lg:grid-cols-6 gap-6 max-w-6xl mx-auto">
              {teamPlans.map((plan) => (
                <Card key={plan.type} className={`bg-card border-border ${plan.popular ? 'border-primary border-2' : ''} relative overflow-hidden`}>
                  {plan.popular && (
                    <Badge className="absolute top-2 right-2 bg-primary text-primary-foreground text-xs">
                      Popular
                    </Badge>
                  )}
                  <CardContent className="p-4">
                    <p className="text-sm text-muted-foreground mb-2 text-center">{plan.type}</p>
                    <p className="text-2xl font-bold text-primary text-center">{plan.price}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Features Comparison */}
          <div className="mt-20 max-w-4xl mx-auto">
            <h3 className="text-2xl font-bold text-center mb-8 text-foreground">What's Included</h3>
            <div className="grid md:grid-cols-3 gap-6">
              <Card className="bg-card border-border">
                <CardContent className="p-6">
                  <h4 className="font-bold text-lg mb-4 text-foreground">1 Pack</h4>
                  <ul className="space-y-2">
                    <li className="flex items-start gap-2">
                      <Check className="h-5 w-5 text-primary mt-0.5" />
                      <span className="text-muted-foreground">Performance Diagnostic</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="h-5 w-5 text-primary mt-0.5" />
                      <span className="text-muted-foreground">Training Program</span>
                    </li>
                  </ul>
                </CardContent>
              </Card>

              <Card className="bg-card border-border">
                <CardContent className="p-6">
                  <h4 className="font-bold text-lg mb-4 text-foreground">2 Packs</h4>
                  <ul className="space-y-2">
                    <li className="flex items-start gap-2">
                      <Check className="h-5 w-5 text-primary mt-0.5" />
                      <span className="text-muted-foreground">Everything in 1 Pack</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="h-5 w-5 text-primary mt-0.5" />
                      <span className="text-muted-foreground">Nutrition Guidance</span>
                    </li>
                  </ul>
                </CardContent>
              </Card>

              <Card className="bg-card border-primary border-2">
                <CardContent className="p-6">
                  <h4 className="font-bold text-lg mb-4 text-primary">3 Packs (Complete)</h4>
                  <ul className="space-y-2">
                    <li className="flex items-start gap-2">
                      <Check className="h-5 w-5 text-primary mt-0.5" />
                      <span className="text-muted-foreground">Everything in 2 Packs</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="h-5 w-5 text-primary mt-0.5" />
                      <span className="text-muted-foreground">Psychology Coaching</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="h-5 w-5 text-primary mt-0.5" />
                      <span className="text-muted-foreground">Priority Support</span>
                    </li>
                  </ul>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>

      <ScrollToTop />
      <Footer />
    </div>
  );
};

export default ViewPlans;
