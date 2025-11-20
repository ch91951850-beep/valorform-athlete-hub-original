import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { Card, CardContent } from "@/components/ui/card";

const FullBodyWeight = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <h1 className="text-5xl md:text-6xl font-bold mb-6 text-foreground">
            Full Body Weight
          </h1>
          
          <Card className="bg-card border-border mb-8">
            <CardContent className="p-8">
              <h2 className="text-2xl font-bold mb-4 text-primary">What is it?</h2>
              <p className="text-muted-foreground mb-6 leading-relaxed">
                Comprehensive full-body weight training programs that build balanced strength, muscle, and functional capacity. We integrate compound movements, isolation exercises, and progressive overload for complete physical development.
              </p>
              
              <h2 className="text-2xl font-bold mb-4 text-primary">Why is it important?</h2>
              <p className="text-muted-foreground mb-6 leading-relaxed">
                Balanced full-body training prevents muscle imbalances, reduces injury risk, and builds a complete physique. Unlike body-part splits, full-body training ensures functional strength that translates to real-world performance and athleticism.
              </p>
              
              <h2 className="text-2xl font-bold mb-4 text-primary">What it's for</h2>
              <p className="text-muted-foreground leading-relaxed">
                Ideal for anyone looking to build overall strength and muscle mass efficiently. Our full-body programs are adaptable to all levels—from beginners learning fundamental movement patterns to advanced athletes seeking maximum strength gains.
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

export default FullBodyWeight;
