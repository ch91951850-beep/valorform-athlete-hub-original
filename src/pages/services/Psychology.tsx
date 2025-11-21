import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { Card, CardContent } from "@/components/ui/card";
import psychologyImage from "@/assets/services/psychology.jpg";

const Psychology = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <h1 className="text-5xl md:text-6xl font-bold mb-6 text-foreground">
            Psychology
          </h1>
          
          <img 
            src={psychologyImage} 
            alt="Psychology" 
            className="w-full h-64 object-cover rounded-lg mb-8 shadow-lg"
          />
          
          <Card className="bg-card border-border mb-8">
            <CardContent className="p-8">
              <h2 className="text-2xl font-bold mb-4 text-primary">What is it?</h2>
              <p className="text-muted-foreground mb-6 leading-relaxed">
                Mental performance support.
              </p>
              
              <h2 className="text-2xl font-bold mb-4 text-primary">Why is it important?</h2>
              <p className="text-muted-foreground mb-6 leading-relaxed">
                Mental strength, focus, confidence, and resilience are as critical as physical capabilities. Psychological skills separate good athletes from great ones, especially under pressure.
              </p>
              
              <h2 className="text-2xl font-bold mb-4 text-primary">What is it for?</h2>
              <p className="text-muted-foreground leading-relaxed">
                Psychology coaching develops mental tools to enhance performance, manage stress, maintain motivation, and build the mindset required for consistent excellence.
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

export default Psychology;
