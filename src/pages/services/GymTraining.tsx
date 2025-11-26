import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Target, TrendingUp, BarChart3, Dumbbell } from "lucide-react";
import gymTrainingImage from "@/assets/services/gym-training.jpg";
import { Link } from "react-router-dom";

const GymTraining = () => {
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

          {/* Pricing */}
          <Card className="bg-card border-primary/50 border-2 mb-6">
            <CardContent className="p-8">
              <h2 className="text-2xl font-bold mb-6 text-foreground">Pricing</h2>
              
              <div className="bg-background/50 rounded-lg p-6 mb-6">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="text-xl font-semibold text-foreground mb-1">Single Training Session</h3>
                    <p className="text-muted-foreground">One-off gym training</p>
                  </div>
                  <div className="text-right">
                    <p className="text-4xl font-bold text-primary">£25</p>
                    <p className="text-sm text-muted-foreground">per session</p>
                  </div>
                </div>
              </div>

              <div className="mb-6">
                <h3 className="text-lg font-semibold text-foreground mb-2">Monthly Programs</h3>
                <p className="text-muted-foreground mb-4">Include gym training in your monthly plan for better value</p>
                
                <div className="grid grid-cols-2 gap-4">
                  <Button 
                    asChild
                    variant="outline"
                    className="border-border hover:bg-accent"
                  >
                    <Link to="/categories/normal-people">Fitness Enthusiast Plans</Link>
                  </Button>
                  <Button 
                    asChild
                    className="bg-primary text-primary-foreground hover:bg-primary/90"
                  >
                    <Link to="/categories/elite-athletes">Elite Athlete Plans</Link>
                  </Button>
                </div>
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
