import { Link, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { Button } from "@/components/ui/button";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Helmet>
        <title>Page Not Found (404) | Valorform</title>
        <meta name="robots" content="noindex, follow" />
        <meta name="description" content="The page you're looking for doesn't exist. Explore our personal training, athletic performance, nutrition and football training services." />
      </Helmet>
      <Navigation />
      <main id="main-content" className="flex-1 flex items-center justify-center px-4 pt-32 pb-20">
        <div className="text-center max-w-2xl">
          <p className="text-7xl md:text-9xl font-bold text-primary mb-4">404</p>
          <h1 className="text-3xl md:text-4xl font-bold mb-4 text-foreground">
            This page took a rest day
          </h1>
          <p className="text-lg text-muted-foreground mb-10">
            The page you tried to reach doesn't exist or has moved. Jump back into one of our core programs below.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button asChild size="lg"><Link to="/">Homepage</Link></Button>
            <Button asChild size="lg" variant="outline"><Link to="/services/gym-training">Personal Training</Link></Button>
            <Button asChild size="lg" variant="outline"><Link to="/services/football-training">Football Training</Link></Button>
            <Button asChild size="lg" variant="outline"><Link to="/areas-of-expertise">All Services</Link></Button>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default NotFound;
