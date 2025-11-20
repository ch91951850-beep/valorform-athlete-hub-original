import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { Card, CardContent } from "@/components/ui/card";

const GymTraining = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <h1 className="text-5xl md:text-6xl font-bold mb-6 text-foreground">
            Gym Training
          </h1>
          
          <Card className="bg-card border-border mb-8">
            <CardContent className="p-8">
              <h2 className="text-2xl font-bold mb-4 text-primary">What is it?</h2>
              <p className="text-muted-foreground mb-6 leading-relaxed">
                Our gym training programs combine strength training, conditioning, and functional movement to build a stronger, more capable body. Each session is scientifically designed to maximize results while minimizing injury risk.
              </p>
              
              <h2 className="text-2xl font-bold mb-4 text-primary">Why is it important?</h2>
              <p className="text-muted-foreground mb-6 leading-relaxed">
                Strength is the foundation of all athletic performance and everyday function. Proper gym training improves bone density, metabolic health, injury resistance, and overall quality of life. It's not just about looking good—it's about building a body that performs optimally in all aspects of life.
              </p>
              
              <h2 className="text-2xl font-bold mb-4 text-primary">What it's for</h2>
              <p className="text-muted-foreground leading-relaxed">
                Whether you're training for a specific sport, general fitness, or aesthetic goals, our gym programs are tailored to your needs. We focus on progressive overload, proper technique, and periodization to ensure continuous improvement and long-term success.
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
