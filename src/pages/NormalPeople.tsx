import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import normalImg1 from "@/assets/normal-training-1.jpg";
import normalImg2 from "@/assets/normal-training-2.jpg";

const NormalPeople = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-6xl">
          <h1 className="text-5xl md:text-6xl font-bold text-center mb-4 text-foreground">
            Fitness Enthusiasts Program
          </h1>
          <p className="text-center text-muted-foreground text-lg mb-12">
            Build sustainable health and fitness habits
          </p>

          <div className="grid md:grid-cols-2 gap-6 mb-16">
            <img src={normalImg1} alt="Group fitness training" className="w-full h-64 object-cover rounded-lg" />
            <img src={normalImg2} alt="Outdoor training" className="w-full h-64 object-cover rounded-lg" />
          </div>

          <Card className="bg-card border-primary border-2 max-w-3xl mx-auto mb-16">
            <CardContent className="p-8 text-center">
              <h2 className="text-3xl font-bold text-primary mb-3">Available upon request</h2>
              <p className="text-muted-foreground mb-6">
                Periodized Fitness Enthusiast plans are available upon request. Get in touch and we'll tailor
                a programme to your goals — all pricing in €.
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
                <li>• Anyone looking to improve their fitness and health</li>
                <li>• Beginners starting their fitness journey</li>
                <li>• Those wanting to build sustainable exercise habits</li>
                <li>• People seeking guidance and accountability</li>
                <li>• Individuals ready to invest in their wellbeing</li>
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

export default NormalPeople;
