import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { Card, CardContent } from "@/components/ui/card";
import performanceImage from "@/assets/services/performance-diagnostic.jpg";

const PerformanceDiagnostic = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <h1 className="text-5xl md:text-6xl font-bold mb-6 text-foreground">
            Performance Diagnostic
          </h1>
          
          <img 
            src={performanceImage} 
            alt="Performance Diagnostic" 
            className="w-full h-64 object-cover rounded-lg mb-8 shadow-lg"
          />
          
          <Card className="bg-card border-border mb-8">
            <CardContent className="p-8">
              <h2 className="text-2xl font-bold mb-4 text-primary">What is it?</h2>
              <p className="text-muted-foreground mb-6 leading-relaxed">
                Scientific testing.
              </p>
              
              <h2 className="text-2xl font-bold mb-4 text-primary">Why is it important?</h2>
              <p className="text-muted-foreground mb-6 leading-relaxed">
                Comprehensive diagnostics provide objective data about your current capabilities, strengths, weaknesses, and physiological characteristics. This removes guesswork from program design.
              </p>
              
              <h2 className="text-2xl font-bold mb-4 text-primary">What is it for?</h2>
              <p className="text-muted-foreground leading-relaxed">
                Performance diagnostics create the baseline for individualized training programs and allow precise tracking of improvements over time.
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

export default PerformanceDiagnostic;
