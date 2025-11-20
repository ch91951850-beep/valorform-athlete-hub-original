import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { Card, CardContent } from "@/components/ui/card";

const LactateTest = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <h1 className="text-5xl md:text-6xl font-bold mb-6 text-foreground">
            Lactate Test
          </h1>
          
          <Card className="bg-card border-border mb-8">
            <CardContent className="p-8">
              <h2 className="text-2xl font-bold mb-4 text-primary">What is it?</h2>
              <p className="text-muted-foreground mb-6 leading-relaxed">
                A precision metabolic test that measures lactate levels in your blood at different exercise intensities. This reveals your individual lactate threshold and optimal training zones for endurance development.
              </p>
              
              <h2 className="text-2xl font-bold mb-4 text-primary">Why is it important?</h2>
              <p className="text-muted-foreground mb-6 leading-relaxed">
                Training at the wrong intensity wastes time and limits progress. The lactate test provides objective data about your metabolism, allowing us to prescribe exact training intensities for maximum endurance improvement. This is crucial for anyone serious about endurance performance.
              </p>
              
              <h2 className="text-2xl font-bold mb-4 text-primary">What it's for</h2>
              <p className="text-muted-foreground leading-relaxed">
                Endurance athletes, football players, and anyone looking to improve their cardiovascular fitness benefit from lactate testing. It removes the guesswork from training intensity, prevents overtraining, and ensures every session is optimized for your specific physiology.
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

export default LactateTest;
