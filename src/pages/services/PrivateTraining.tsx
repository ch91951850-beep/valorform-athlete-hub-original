import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { Card, CardContent } from "@/components/ui/card";
import { Target, TrendingUp, BarChart3, UserCircle } from "lucide-react";
import privateTrainingImage from "@/assets/services/private-training.jpg";

const PrivateTraining = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <div className="flex items-center gap-4 mb-6">
            <UserCircle className="h-12 w-12 text-primary" />
            <h1 className="text-5xl md:text-6xl font-bold text-foreground">
              Private Training Session
            </h1>
          </div>
          
          <img 
            src={privateTrainingImage} 
            alt="Private Training" 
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
                  1-on-1 individual coaching sessions completely personalized to your goals, needs, and current abilities. You receive 100% of your coach's attention, with every exercise, rep, and rest period optimized for your success.
                </p>
              </div>
              
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <TrendingUp className="h-6 w-6 text-primary" />
                  <h2 className="text-2xl font-bold text-foreground">Benefits in Sport</h2>
                </div>
                <p className="text-muted-foreground leading-relaxed">
                  Private sessions provide personalized attention, technique correction, and customized programming that group settings can't match. Every detail is optimized for your specific needs, allowing for rapid skill development and injury prevention.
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
                  With dedicated one-on-one attention, you progress faster and more safely than in group settings. Your coach can immediately correct form, adjust intensity, and modify programming based on your daily readiness and long-term goals, maximizing every training minute.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <ScrollToTop />
      <Footer />
    </div>
  );
};

export default PrivateTraining;
