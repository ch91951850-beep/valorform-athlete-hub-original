import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { Card, CardContent } from "@/components/ui/card";
import { Star } from "lucide-react";

const Reviews = () => {
  const reviews = [
    {
      name: "Sarah M.",
      role: "Marathon Runner",
      rating: 5,
      text: "Valorform transformed my training. The science-based approach helped me achieve a personal best in my last marathon. The nutrition and psychology coaching made all the difference.",
    },
    {
      name: "James T.",
      role: "Football Player",
      rating: 5,
      text: "The performance diagnostics identified weaknesses I didn't know I had. My speed and agility have improved dramatically in just 3 months. Highly recommended!",
    },
    {
      name: "Emily R.",
      role: "Fitness Enthusiast",
      rating: 5,
      text: "I started as a complete beginner and the team at Valorform made me feel supported every step of the way. I've lost 15kg and gained so much confidence.",
    },
    {
      name: "Marcus K.",
      role: "Professional Athlete",
      rating: 5,
      text: "The lactate testing and detailed analysis took my training to the next level. The personalized approach is exactly what serious athletes need.",
    },
    {
      name: "Lisa W.",
      role: "Gym Regular",
      rating: 5,
      text: "Finally found a program that explains the 'why' behind every exercise. The education component sets Valorform apart from other training services.",
    },
    {
      name: "David P.",
      role: "Team Coach",
      rating: 5,
      text: "Brought my entire team to Valorform for team training sessions. The improvement in performance and team cohesion has been remarkable.",
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-6xl">
          <h1 className="text-5xl md:text-6xl font-bold text-center mb-4 text-foreground">
            Client Reviews
          </h1>
          <p className="text-center text-muted-foreground text-lg mb-16">
            See what our clients say about their Valorform experience
          </p>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {reviews.map((review, idx) => (
              <Card key={idx} className="bg-card border-border hover:border-primary transition-all">
                <CardContent className="p-6">
                  <div className="flex gap-1 mb-4">
                    {[...Array(review.rating)].map((_, i) => (
                      <Star key={i} className="h-5 w-5 fill-primary text-primary" />
                    ))}
                  </div>
                  <p className="text-foreground mb-4 italic">"{review.text}"</p>
                  <div className="border-t border-border pt-4">
                    <p className="font-bold text-foreground">{review.name}</p>
                    <p className="text-sm text-muted-foreground">{review.role}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Stats Section */}
          <div className="grid md:grid-cols-3 gap-8 mt-20">
            <Card className="bg-card border-border text-center">
              <CardContent className="p-8">
                <h3 className="text-5xl font-bold text-primary mb-2">500+</h3>
                <p className="text-muted-foreground">Satisfied Clients</p>
              </CardContent>
            </Card>
            <Card className="bg-card border-border text-center">
              <CardContent className="p-8">
                <h3 className="text-5xl font-bold text-primary mb-2">4.9/5</h3>
                <p className="text-muted-foreground">Average Rating</p>
              </CardContent>
            </Card>
            <Card className="bg-card border-border text-center">
              <CardContent className="p-8">
                <h3 className="text-5xl font-bold text-primary mb-2">95%</h3>
                <p className="text-muted-foreground">Success Rate</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <ScrollToTop />
      <Footer />
    </div>
  );
};

export default Reviews;
