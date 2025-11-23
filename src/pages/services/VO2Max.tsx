import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { Card, CardContent } from "@/components/ui/card";
import performanceImage from "@/assets/services/performance-diagnostic.jpg";

const VO2Max = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <h1 className="text-5xl md:text-6xl font-bold mb-6 text-foreground">
            VO2 Max Testing
          </h1>
          
          <img 
            src={performanceImage} 
            alt="VO2 Max Testing" 
            className="w-full h-64 object-cover rounded-lg mb-8 shadow-lg"
          />
          
          <Card className="bg-card border-border mb-8">
            <CardContent className="p-8">
              <h2 className="text-2xl font-bold mb-4 text-primary">What is it?</h2>
              <p className="text-muted-foreground mb-6 leading-relaxed">
                VO2 Max testing measures the maximum amount of oxygen your body can utilize during intense exercise. It's the gold standard assessment of cardiovascular fitness and aerobic capacity, providing a precise metric of your endurance potential.
              </p>
              
              <h2 className="text-2xl font-bold mb-4 text-primary">Why is it important?</h2>
              <p className="text-muted-foreground mb-6 leading-relaxed">
                Your VO2 Max is one of the strongest predictors of endurance performance and overall cardiovascular health. Understanding this metric allows us to identify your current fitness level, track improvements over time, and detect potential health risks. It's essential for optimizing training intensity and preventing overtraining.
              </p>
              
              <h2 className="text-2xl font-bold mb-4 text-primary">What is it for?</h2>
              <p className="text-muted-foreground mb-6 leading-relaxed">
                VO2 Max data allows us to create precisely calibrated training zones that maximize your aerobic development. By knowing your exact oxygen utilization capacity, we can design programs that improve your endurance efficiently without wasting time on ineffective intensities.
              </p>
              
              <h2 className="text-2xl font-bold mb-4 text-primary">How it helps your training</h2>
              <p className="text-muted-foreground leading-relaxed">
                With VO2 Max testing, we establish personalized training zones that ensure you're working at the right intensity for your goals. This data helps us track your cardiovascular improvements objectively, adjust your training load scientifically, and predict your performance potential in endurance activities. It takes the guesswork out of training and replaces it with precision.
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

export default VO2Max;
