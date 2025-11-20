import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { Card, CardContent } from "@/components/ui/card";

const PerformanceDiagnostic = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <h1 className="text-5xl md:text-6xl font-bold mb-6 text-foreground">
            Performance Diagnostic
          </h1>
          
          <Card className="bg-card border-border mb-8">
            <CardContent className="p-8">
              <h2 className="text-2xl font-bold mb-4 text-primary">What is it?</h2>
              <p className="text-muted-foreground mb-6 leading-relaxed">
                Performance Diagnostic is a comprehensive assessment that measures your physical capabilities, strengths, and areas for improvement. Using state-of-the-art equipment and scientific methods, we analyze your current fitness level, movement patterns, and athletic potential.
              </p>
              
              <h2 className="text-2xl font-bold mb-4 text-primary">Why is it important?</h2>
              <p className="text-muted-foreground mb-6 leading-relaxed">
                Understanding your baseline is crucial for creating effective, personalized training programs. Without proper diagnostics, training can be inefficient or even counterproductive. Our diagnostic reveals exactly where you are and provides a clear roadmap for where you need to go.
              </p>
              
              <h2 className="text-2xl font-bold mb-4 text-primary">What it's for</h2>
              <p className="text-muted-foreground leading-relaxed">
                This diagnostic serves as the foundation for all our training programs. It identifies your strengths to build upon, weaknesses to address, injury risks to prevent, and optimal training zones for maximum results. Whether you're an elite athlete or just starting your fitness journey, this assessment ensures your training is built on science, not guesswork.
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
