import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { Card, CardContent } from "@/components/ui/card";

const Nutrition = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <h1 className="text-5xl md:text-6xl font-bold mb-6 text-foreground">
            Nutrition
          </h1>
          
          <Card className="bg-card border-border mb-8">
            <CardContent className="p-8">
              <h2 className="text-2xl font-bold mb-4 text-primary">What is it?</h2>
              <p className="text-muted-foreground mb-6 leading-relaxed">
                Evidence-based nutritional guidance tailored to your goals, lifestyle, and training demands. We provide personalized meal plans, macronutrient targets, and supplement recommendations based on the latest sports nutrition research.
              </p>
              
              <h2 className="text-2xl font-bold mb-4 text-primary">Why is it important?</h2>
              <p className="text-muted-foreground mb-6 leading-relaxed">
                You can't out-train a poor diet. Nutrition is responsible for recovery, performance, body composition, and overall health. Without proper fueling, even the best training program will fall short. Our nutrition coaching ensures your body has exactly what it needs to perform and recover optimally.
              </p>
              
              <h2 className="text-2xl font-bold mb-4 text-primary">What it's for</h2>
              <p className="text-muted-foreground leading-relaxed">
                Whether you're looking to lose fat, gain muscle, improve performance, or simply eat healthier, our nutrition programs provide sustainable, science-backed strategies. We focus on real food, practical approaches, and long-term behavior change—not quick fixes or restrictive diets.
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
