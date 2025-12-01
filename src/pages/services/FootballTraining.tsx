import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Target, TrendingUp, BarChart3, CircleDot } from "lucide-react";
import footballTrainingImage from "@/assets/services/football-training.jpg";
import { Link } from "react-router-dom";
import { Questionnaire } from "@/components/Questionnaire";
import { useState } from "react";

const FootballTraining = () => {
  const [questionnaireOpen, setQuestionnaireOpen] = useState(false);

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

          {/* Football Training Programs */}
          <Card className="bg-card border-primary/50 border-2 mb-6">
            <CardContent className="p-8">
              <h2 className="text-2xl font-bold mb-4 text-foreground">Football Training Programs</h2>
              <p className="text-muted-foreground mb-6">
                Personalized 1-on-1 football coaching tailored to your goals. Training focuses on what you want to improve, combined with my professional suggestions to maximize your development. Available as solo sessions or train with a partner/group for better value.
              </p>
              
              <div className="grid sm:grid-cols-3 gap-4 mb-6">
                <div className="bg-background/50 rounded-lg p-4 text-center border border-border">
                  <h4 className="font-semibold text-foreground mb-1">Solo Athlete</h4>
                  <p className="text-xl font-bold text-primary">From £35/session</p>
                </div>
                <div className="bg-background/50 rounded-lg p-4 text-center border border-border">
                  <h4 className="font-semibold text-foreground mb-1">Dual Force (2 athletes)</h4>
                  <p className="text-xl font-bold text-primary">From £50/session</p>
                </div>
                <div className="bg-background/50 rounded-lg p-4 text-center border border-border">
                  <h4 className="font-semibold text-foreground mb-1">Elite Trio (3 athletes)</h4>
                  <p className="text-xl font-bold text-primary">From £60/session</p>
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
