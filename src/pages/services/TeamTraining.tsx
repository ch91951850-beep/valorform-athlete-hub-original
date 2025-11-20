import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { Card, CardContent } from "@/components/ui/card";

const TeamTraining = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <h1 className="text-5xl md:text-6xl font-bold mb-6 text-foreground">
            Team Training Session
          </h1>
          
          <Card className="bg-card border-border mb-8">
            <CardContent className="p-8">
              <h2 className="text-2xl font-bold mb-4 text-primary">What is it?</h2>
              <p className="text-muted-foreground mb-6 leading-relaxed">
                Small group or team training sessions designed to build collective fitness, team cohesion, and competitive spirit. We create challenging yet supportive environments where athletes push each other to new levels.
              </p>
              
              <h2 className="text-2xl font-bold mb-4 text-primary">Why is it important?</h2>
              <p className="text-muted-foreground mb-6 leading-relaxed">
                Team training builds camaraderie, competitive drive, and shared commitment. The group dynamic creates accountability and motivation that's difficult to replicate alone. For sports teams, unified physical preparation ensures everyone is on the same page physically and mentally.
              </p>
              
              <h2 className="text-2xl font-bold mb-4 text-primary">What it's for</h2>
              <p className="text-muted-foreground leading-relaxed">
                Ideal for sports teams, training partners, or groups with similar goals. Team sessions combine the benefits of expert coaching with the motivational power of training alongside committed peers. It's an efficient, cost-effective way to access high-level coaching while building team unity.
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

export default TeamTraining;
