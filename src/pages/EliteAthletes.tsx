import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { SEO } from "@/components/SEO";
import { AvailabilityBadges } from "@/components/AvailabilityBadges";
import eliteImg1 from "@/assets/elite-athlete-1.jpg";
import eliteImg2 from "@/assets/elite-athlete-2.jpg";

const EliteAthletes = () => {
  return (
    <div className="min-h-screen bg-background">
      <SEO
        title="Elite Athlete Coaching Munich | Valorform"
        description="Periodized 1:1 coaching for competitive athletes in Munich and online. Built around your competition calendar with science-based testing and recovery."
        path="/elite-athletes"
        ogType="product"
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "Service",
          "name": "Elite Athletes Program",
          "serviceType": "Performance Coaching",
          "areaServed": [
            { "@type": "City", "name": "Munich" },
            { "@type": "Country", "name": "Germany" },
          ],
          "provider": { "@type": "LocalBusiness", "name": "Valorform", "url": "https://valorform.com/" },
          "url": "https://valorform.com/elite-athletes",
          "audience": { "@type": "Audience", "audienceType": "Competitive Athletes" },
        }}
      />
      <Navigation />

      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-6xl">
          <h1 className="text-5xl md:text-6xl font-bold text-center mb-4 text-primary">
            Elite Athletes Program — Munich
          </h1>
          <p className="text-center text-muted-foreground text-lg mb-4">
            Designed for competitive athletes seeking peak performance
          </p>
          <AvailabilityBadges inPerson online align="center" className="mb-10" />

          <div className="grid md:grid-cols-2 gap-6 mb-16">
            <img src={eliteImg1} alt="Elite athlete strength training in Munich" className="w-full h-64 object-cover rounded-lg" loading="lazy" width={1200} height={800} />
            <img src={eliteImg2} alt="Performance testing for competitive athletes" className="w-full h-64 object-cover rounded-lg" loading="lazy" width={1200} height={800} />
          </div>

          <Card className="bg-card border-primary border-2 max-w-3xl mx-auto mb-16">
            <CardContent className="p-8 text-center">
              <h2 className="text-3xl font-bold text-primary mb-3">Available upon request</h2>
              <p className="text-muted-foreground mb-6">
                Elite Athlete periodized plans are available upon request — in-person in Munich or fully online.
                Reach out and we'll build a programme around your competition calendar.
              </p>
              <a href="/#contact">
                <Button size="lg" className="shadow-accent-glow">Request a quote</Button>
              </a>
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardContent className="p-8">
              <h2 className="text-2xl font-bold mb-4 text-foreground">Who This Program Is For</h2>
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
