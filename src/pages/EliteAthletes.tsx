import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import eliteImg1 from "@/assets/elite-athlete-1.jpg";
import eliteImg2 from "@/assets/elite-athlete-2.jpg";

const EliteAthletes = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-6xl">
          <h1 className="text-5xl md:text-6xl font-bold text-center mb-4 text-primary">
            Elite Athletes Program
          </h1>
          <p className="text-center text-muted-foreground text-lg mb-12">
            Designed for competitive athletes seeking peak performance
          </p>

          <div className="grid md:grid-cols-2 gap-6 mb-16">
            <img src={eliteImg1} alt="Elite training" className="w-full h-64 object-cover rounded-lg" />
            <img src={eliteImg2} alt="Performance training" className="w-full h-64 object-cover rounded-lg" />
          </div>

          <Card className="bg-card border-primary border-2 max-w-3xl mx-auto mb-16">
            <CardContent className="p-8 text-center">
              <h2 className="text-3xl font-bold text-primary mb-3">Available upon request</h2>
              <p className="text-muted-foreground mb-6">
                Elite Athlete periodized plans are available upon request. Reach out and we'll build a
                programme around your competition calendar — all pricing in €.
              </p>
              <a href="/#contact">
                <Button size="lg" className="shadow-accent-glow">Request a quote</Button>
              </a>
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardContent className="p-8">
              <h3 className="text-2xl font-bold mb-4 text-foreground">Who This Program Is For</h3>
              <ul className="space-y-2 text-muted-foreground">
                <li>• Competitive athletes in any sport</li>
                <li>• Athletes preparing for major competitions or events</li>
                <li>• Those seeking measurable performance improvements</li>
                <li>• Athletes committed to evidence-based training</li>
                <li>• Individuals ready to invest in their athletic future</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>

      <ScrollToTop />
      <Footer />
    </div>
  );
};

export default EliteAthletes;
