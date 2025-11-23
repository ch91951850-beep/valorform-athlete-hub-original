import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "react-router-dom";

const WhatAreWeDoing = () => {
  const services = [
    { title: "Fat Analysis", path: "/services/fat-analysis", desc: "Body fat % measurement to optimize speed/endurance" },
    { title: "Football Training", path: "/services/football-training", desc: "Sport-specific sessions" },
    { title: "Full Body Weight", path: "/services/full-body-weight", desc: "Tracks body mass for training adjustments" },
    { title: "Gym Training", path: "/services/gym-training", desc: "Strength and hypertrophy" },
    { title: "Lactate Test", path: "/services/lactate-test", desc: "Measures anaerobic threshold" },
    { title: "Nutrition", path: "/services/nutrition", desc: "Personalized meal adjustments" },
    { title: "Performance Diagnostics", path: "/services/performance-diagnostic", desc: "Scientific testing" },
    { title: "Private Training", path: "/services/private-training", desc: "1-on-1 individual coaching" },
    { title: "Psychology", path: "/services/psychology", desc: "Mental performance support" },
    { title: "Team Training", path: "/services/team-training", desc: "Group sessions" },
    { title: "VO2 Max", path: "/services/vo2-max", desc: "Maximum oxygen utilization testing" },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-6xl">
          <h1 className="text-5xl md:text-6xl font-bold mb-6 text-center text-foreground">
            What Are We Doing?
          </h1>
          
          <p className="text-xl text-center text-muted-foreground mb-12 max-w-3xl mx-auto">
            Explore our comprehensive range of scientific training and diagnostic services designed to optimize your performance and health.
          </p>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((service) => (
              <Link key={service.title} to={service.path}>
                <Card className="bg-card border-border hover:border-primary transition-all duration-300 group h-full">
                  <CardContent className="p-6">
                    <h3 className="text-xl font-bold mb-2 text-foreground group-hover:text-primary transition-colors">
                      {service.title}
                    </h3>
                    <p className="text-muted-foreground">{service.desc}</p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </div>

      <ScrollToTop />
      <Footer />
    </div>
  );
};

export default WhatAreWeDoing;
