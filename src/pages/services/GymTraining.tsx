import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { Card, CardContent } from "@/components/ui/card";
import gymImage from "@/assets/services/gym-training.jpg";

const GymTraining = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <h1 className="text-5xl md:text-6xl font-bold mb-6 text-foreground">
            Gym Training
          </h1>
          
          <img 
            src={gymImage} 
            alt="Gym Training" 
            className="w-full h-64 object-cover rounded-lg mb-8 shadow-lg"
          />
          
          <Card className="bg-card border-border mb-8">
            <CardContent className="p-8">
              <h2 className="text-2xl font-bold mb-4 text-primary">What is it?</h2>
              <p className="text-muted-foreground mb-6 leading-relaxed">
                Strength and hypertrophy.
              </p>
              
              <h2 className="text-2xl font-bold mb-4 text-primary">Why is it important?</h2>
              <p className="text-muted-foreground mb-6 leading-relaxed">
                Structured gym training builds muscular strength, power, and size—all essential for athletic performance and injury prevention. Progressive overload in the gym translates directly to on-field capabilities.
              </p>
              
              <h2 className="text-2xl font-bold mb-4 text-primary">What is it for?</h2>
              <p className="text-muted-foreground leading-relaxed">
                Gym training develops the physical foundation needed for sport-specific performance, improves body composition, and enhances overall athletic capacity.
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
