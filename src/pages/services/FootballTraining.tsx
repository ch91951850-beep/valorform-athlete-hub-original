import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { TrendingUp, Check } from "lucide-react";
import { Link } from "react-router-dom";

const FootballTraining = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-4xl">
          {/* Badge */}
          <div className="flex justify-center mb-6">
            <div className="bg-primary/20 text-primary px-4 py-2 rounded-full text-sm font-semibold">
              Football Specialist
            </div>
          </div>

          {/* Icon */}
          <div className="flex justify-center mb-8">
            <div className="w-20 h-20 rounded-full bg-primary/20 flex items-center justify-center">
              <TrendingUp className="w-10 h-10 text-primary" />
            </div>
          </div>

          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-5xl md:text-6xl font-bold mb-4 text-foreground">
              Football Training
            </h1>
            <p className="text-xl text-muted-foreground">
              Field-based sessions for technical skills, tactics, and game intelligence
            </p>
          </div>
          
          {/* What It Is */}
          <Card className="bg-card/50 border-border mb-6">
            <CardContent className="p-8">
              <h2 className="text-2xl font-bold mb-4 text-foreground">What It Is</h2>
              <p className="text-muted-foreground leading-relaxed">
                Field-based sessions targeting technical skills, tactics, and game intelligence. Comprehensive football-specific training that develops all aspects of your game from ball control to tactical awareness.
              </p>
            </CardContent>
          </Card>

          {/* Benefits in Sport */}
          <Card className="bg-card/50 border-border mb-6">
            <CardContent className="p-8">
              <h2 className="text-2xl font-bold mb-4 text-foreground">Benefits in Sport</h2>
              <p className="text-muted-foreground leading-relaxed">
                Enhances passing, shooting, dribbling, positioning, and tactical awareness. Focused training on football-specific skills ensures you develop the technical abilities and game understanding needed to excel on the pitch.
              </p>
            </CardContent>
          </Card>

          {/* Performance Impact */}
          <Card className="bg-card/50 border-border mb-6">
            <CardContent className="p-8">
              <h2 className="text-2xl font-bold mb-4 text-foreground">Performance Impact</h2>
              <p className="text-muted-foreground leading-relaxed mb-6">
                Players move smarter, make faster decisions, and execute techniques effectively during games. Improved technical skills and tactical understanding translate directly to better performance in matches.
              </p>
              
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-primary flex-shrink-0" />
                  <span className="text-foreground">Enhanced ball control and first touch</span>
                </div>
                <div className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-primary flex-shrink-0" />
                  <span className="text-foreground">Improved passing accuracy and vision</span>
                </div>
                <div className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-primary flex-shrink-0" />
                  <span className="text-foreground">Better positioning and tactical awareness</span>
                </div>
                <div className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-primary flex-shrink-0" />
                  <span className="text-foreground">Faster decision-making under pressure</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Football Training Programs */}
          <Card className="bg-card border-primary/50 border-2 mb-6">
            <CardContent className="p-8">
              <h2 className="text-2xl font-bold mb-4 text-foreground">Football Training Programs</h2>
              <p className="text-muted-foreground mb-6">
                Choose from our specialized football training packages with customizable focus areas including Speed, Agility, Condition, Power, Skills, Tactics, Game Intelligence, and Mobility.
              </p>
              
              <Button 
                asChild
                className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                size="lg"
              >
                <Link to="/categories/football-training">
                  View Football Training Plans
                  <span className="block text-xs mt-1 opacity-80">Individual programs from £80/month</span>
                </Link>
              </Button>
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

export default FootballTraining;
