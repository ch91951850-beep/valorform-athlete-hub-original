import { useState, useEffect } from "react";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { Card, CardContent } from "@/components/ui/card";
import { ChevronLeft, ChevronRight, Quote, TrendingUp, Users, Target } from "lucide-react";
import { Button } from "@/components/ui/button";

const Reviews = () => {
  const [currentIndex, setCurrentIndex] = useState(0);

  const caseStudies = [
    {
      name: "Marcus Johnson",
      role: "Professional Football Player",
      achievement: "Increased sprint speed by 12%",
      duration: "6 months",
      quote: "The performance diagnostics identified weaknesses I didn't know I had. The combination of targeted gym work and on-pitch training revolutionized my game. I'm now faster, stronger, and mentally sharper than ever.",
      stats: { improvement: "12%", metric: "Sprint Speed" },
    },
    {
      name: "Sarah Mitchell",
      role: "Marathon Runner",
      achievement: "Personal best by 18 minutes",
      duration: "8 months",
      quote: "Valorform transformed my approach to endurance training. The lactate testing and VO2 max analysis gave me precise training zones. Combined with their nutrition coaching, I smashed my personal record.",
      stats: { improvement: "18min", metric: "Marathon Time" },
    },
    {
      name: "James Thompson",
      role: "Aspiring Athlete",
      achievement: "Lost 22kg, gained confidence",
      duration: "12 months",
      quote: "I started as a complete beginner feeling lost in the gym. The team at Valorform created a comprehensive plan covering training, nutrition, and mindset. The transformation has been life-changing.",
      stats: { improvement: "22kg", metric: "Weight Lost" },
    },
    {
      name: "Elena Rodriguez",
      role: "Semi-Pro Footballer",
      achievement: "Secured professional contract",
      duration: "10 months",
      quote: "The psychology coaching was a game-changer. I learned to handle pressure situations and perform consistently at the highest level. The holistic approach prepared me for professional football.",
      stats: { improvement: "Pro", metric: "Contract" },
    },
    {
      name: "David Chen",
      role: "Fitness Enthusiast",
      achievement: "Completed first triathlon",
      duration: "9 months",
      quote: "From someone who couldn't run 5km to completing a triathlon. The periodized training and constant support from the team made an impossible goal achievable. Forever grateful.",
      stats: { improvement: "1st", metric: "Triathlon" },
    },
    {
      name: "Anna Weber",
      role: "Team Captain",
      achievement: "Led team to championship",
      duration: "Season",
      quote: "Brought my entire team for training. The improvement in individual performance and team chemistry was remarkable. We went from mid-table to champions in one season.",
      stats: { improvement: "#1", metric: "Championship" },
    },
  ];

  // Auto-advance carousel every 5 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % caseStudies.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [caseStudies.length]);

  const goToPrevious = () => {
    setCurrentIndex((prev) => (prev - 1 + caseStudies.length) % caseStudies.length);
  };

  const goToNext = () => {
    setCurrentIndex((prev) => (prev + 1) % caseStudies.length);
  };

  const currentStudy = caseStudies[currentIndex];

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-6xl">
          <h1 className="text-5xl md:text-6xl font-bold text-center mb-4 text-foreground">
            Case Studies
          </h1>
          <p className="text-center text-muted-foreground text-lg mb-16">
            Real transformations. Real athletes. Real results.
          </p>

          {/* Carousel Section */}
          <div className="relative mb-20">
            <Card className="bg-gradient-to-br from-card via-card to-primary/5 border-primary/20 overflow-hidden">
              <CardContent className="p-8 md:p-12">
                <div className="grid md:grid-cols-2 gap-8 items-center">
                  {/* Left side - Quote and Info */}
                  <div className="space-y-6">
                    <Quote className="h-12 w-12 text-primary/40" />
                    <p className="text-xl md:text-2xl text-foreground leading-relaxed animate-fade-in">
                      "{currentStudy.quote}"
                    </p>
                    <div className="pt-4 border-t border-border/50">
                      <h3 className="text-2xl font-bold text-foreground">{currentStudy.name}</h3>
                      <p className="text-primary font-medium">{currentStudy.role}</p>
                      <p className="text-muted-foreground text-sm mt-1">Program Duration: {currentStudy.duration}</p>
                    </div>
                  </div>

                  {/* Right side - Achievement Card */}
                  <div className="flex flex-col items-center justify-center">
                    <div className="bg-primary/10 rounded-2xl p-8 text-center w-full max-w-xs">
                      <div className="text-6xl md:text-7xl font-bold text-primary mb-2">
                        {currentStudy.stats.improvement}
                      </div>
                      <div className="text-lg text-muted-foreground uppercase tracking-wider">
                        {currentStudy.stats.metric}
                      </div>
                      <div className="mt-4 pt-4 border-t border-primary/20">
                        <p className="text-foreground font-semibold">{currentStudy.achievement}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Navigation Arrows */}
            <div className="absolute top-1/2 -translate-y-1/2 left-0 right-0 flex justify-between px-2 md:-mx-6 pointer-events-none">
              <Button
                variant="outline"
                size="icon"
                onClick={goToPrevious}
                className="pointer-events-auto rounded-full bg-background/80 backdrop-blur-sm border-border hover:bg-primary hover:text-primary-foreground transition-all"
              >
                <ChevronLeft className="h-5 w-5" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                onClick={goToNext}
                className="pointer-events-auto rounded-full bg-background/80 backdrop-blur-sm border-border hover:bg-primary hover:text-primary-foreground transition-all"
              >
                <ChevronRight className="h-5 w-5" />
              </Button>
            </div>

            {/* Dots Indicator */}
            <div className="flex justify-center gap-2 mt-6">
              {caseStudies.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrentIndex(idx)}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    idx === currentIndex 
                      ? "w-8 bg-primary" 
                      : "w-2 bg-muted-foreground/30 hover:bg-muted-foreground/50"
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Stats Section */}
          <div className="grid md:grid-cols-3 gap-8">
            <Card className="bg-card border-border group hover:border-primary/50 transition-all">
              <CardContent className="p-8 text-center">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                  <Users className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-5xl font-bold text-primary mb-2">500+</h3>
                <p className="text-muted-foreground">Athletes Transformed</p>
              </CardContent>
            </Card>
            <Card className="bg-card border-border group hover:border-primary/50 transition-all">
              <CardContent className="p-8 text-center">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                  <TrendingUp className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-5xl font-bold text-primary mb-2">95%</h3>
                <p className="text-muted-foreground">Goal Achievement Rate</p>
              </CardContent>
            </Card>
            <Card className="bg-card border-border group hover:border-primary/50 transition-all">
              <CardContent className="p-8 text-center">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                  <Target className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-5xl font-bold text-primary mb-2">3x</h3>
                <p className="text-muted-foreground">Faster Progress</p>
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
