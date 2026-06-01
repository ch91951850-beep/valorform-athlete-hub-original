import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { ContactForm } from "@/components/ContactForm";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useCart } from "@/contexts/CartContext";
import athleticImage from "@/assets/services/athletic-training.jpg";
import { useEffect } from "react";
import { useCurrencyFormat } from "@/hooks/useCurrencyFormat";
import { SEO } from "@/components/SEO";

const AthleticTrainingCategory = () => {
  const { toast } = useToast();
  const { addItem } = useCart();
  const { formatPrice } = useCurrencyFormat();

  useEffect(() => {
    if (window.location.hash === "#pricing") {
      setTimeout(() => {
        document.getElementById("pricing")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 100);
    }
  }, []);

  // Base = GBP. Athletic Solo 1 Session targets £82.
  // Packs scale per-session price down so clients clearly save money.
  const soloPricing = [
    { name: "1 Session", gbp: 82 },
    { name: "5 Pack", gbp: 390, savingsGbp: 20 },
    { name: "10 Pack", gbp: 740, savingsGbp: 80 },
    { name: "20 Pack", gbp: 1400, savingsGbp: 240 },
  ];
  // Dual: ~1.5× Solo shared between 2 athletes.
  const dualForcePricing = [
    { name: "1 Session", gbp: 125, savingsGbp: 0 },
    { name: "5 Pack", gbp: 600, savingsGbp: 25 },
    { name: "10 Pack", gbp: 1140, savingsGbp: 110 },
    { name: "20 Pack", gbp: 2160, savingsGbp: 340 },
  ];
  // Trio: ~1.9× Solo shared between 3 athletes.
  const eliteTrioPricing = [
    { name: "1 Session", gbp: 156, savingsGbp: 0 },
    { name: "5 Pack", gbp: 750, savingsGbp: 30 },
    { name: "10 Pack", gbp: 1420, savingsGbp: 140 },
    { name: "20 Pack", gbp: 2680, savingsGbp: 440 },
  ];

  const handleAddToCart = (name: string, duration: string, price: string) => {
    addItem({
      id: `athletic-${name.replace(/\s+/g, "-")}-${duration}`,
      name,
      price,
      duration,
      category: "football",
      quantity: 1,
    });
    toast({ title: "Added to cart!", description: `${name} (${duration}) has been added to your cart.` });
  };

  const renderGrid = (
    items: { name: string; gbp: number; savingsGbp?: number }[],
    prefix: string,
  ) => (
    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {items.map((item) => (
        <div key={item.name} className="bg-background/50 rounded-lg p-4 text-center border border-border">
          <h4 className="font-semibold text-foreground mb-2">{item.name}</h4>
          <p className="text-3xl font-bold text-primary mb-1">{formatPrice(item.gbp)}</p>
          {item.savingsGbp ? (
            <p className="text-sm text-green-500 font-semibold mb-3">Save {formatPrice(item.savingsGbp)} vs Solo</p>
          ) : (
            <p className="mb-3">{item.name === "1 Session" ? <span className="text-xs text-muted-foreground">per session</span> : null}</p>
          )}
          <Button size="sm" className="w-full" onClick={() => handleAddToCart(`${prefix} ${item.name}`, item.name, `£${item.gbp}`)}>
            Add to cart
          </Button>
        </div>
      ))}
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      <SEO
        title="Athletic Training — Speed, Power & Conditioning | Valorform"
        description="Sport-agnostic athletic performance training: speed, power, agility and conditioning. Solo, Dual or Trio packs from 1 to 20 sessions."
        path="/categories/athletic-training"
        ogType="product"
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "Service",
          name: "Athletic Training",
          provider: { "@type": "Organization", name: "Valorform" },
          areaServed: "Worldwide",
          description: "Sport-agnostic athletic performance training — speed, power, agility and conditioning.",
          offers: { "@type": "Offer", price: "95", priceCurrency: "EUR" },
        }}
      />
      <Navigation />

      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <h1 className="text-5xl md:text-6xl font-bold mb-6 text-foreground">Athletic Training</h1>

          <img
            src={athleticImage}
            alt="Athletic Training"
            width={1024}
            height={576}
            loading="lazy"
            className="w-full h-64 object-cover rounded-lg mb-8 shadow-lg"
          />

          <Card className="bg-card border-border mb-12">
            <CardContent className="p-8">
              <h2 className="text-2xl font-bold mb-4 text-primary">What it is</h2>
              <p className="text-muted-foreground mb-6 leading-relaxed">
                Sport-agnostic athletic performance training built around speed, power, agility and conditioning.
                Sessions blend gym-based strength work with on-track sprint mechanics and movement quality drills.
              </p>
              <h2 className="text-2xl font-bold mb-4 text-primary">Why it matters</h2>
              <p className="text-muted-foreground mb-6 leading-relaxed">
                Whether you compete in any sport or want to move better and run faster, athletic training builds the
                physical foundation that lets technique and tactics actually transfer.
              </p>
              <h2 className="text-2xl font-bold mb-4 text-primary">Who it's for</h2>
              <p className="text-muted-foreground leading-relaxed">
                Athletes from any discipline — runners, basketballers, tennis players, combat athletes — looking for
                structured S&C work, plus motivated amateurs who want to train like one.
              </p>
            </CardContent>
          </Card>

          <h2 id="pricing" className="text-3xl font-bold mb-8 text-center text-foreground">Pricing</h2>

          <Card className="bg-card border-border mb-8">
            <CardContent className="p-8">
              <h3 className="text-2xl font-bold mb-4 text-foreground">Solo Athlete</h3>
              <p className="text-muted-foreground mb-6">1-on-1 athletic performance coaching.</p>
              {renderGrid(soloPricing, "Athletic Solo")}
            </CardContent>
          </Card>

          <Card className="bg-card border-border mb-8">
            <CardContent className="p-8">
              <h3 className="text-2xl font-bold mb-2 text-foreground">Dual Force</h3>
              <p className="text-sm text-primary font-semibold mb-4">2 athletes per session</p>
              <p className="text-muted-foreground mb-6">Train with a partner — split the price-per-person, keep the focus.</p>
              {renderGrid(dualForcePricing, "Athletic Dual")}
            </CardContent>
          </Card>

          <Card className="bg-card border-border mb-8">
            <CardContent className="p-8">
              <h3 className="text-2xl font-bold mb-2 text-foreground">Elite Trio</h3>
              <p className="text-sm text-primary font-semibold mb-4">3 athletes per session</p>
              <p className="text-muted-foreground mb-6">Small-group athletic training with maximum coach attention.</p>
              {renderGrid(eliteTrioPricing, "Athletic Trio")}
            </CardContent>
          </Card>

          <h2 className="text-3xl font-bold mb-4 text-center text-foreground">Have questions?</h2>
          <p className="text-center text-muted-foreground mb-8 max-w-2xl mx-auto">
            Not sure which pack fits? Drop us a message and we'll guide you.
          </p>
          <Card className="bg-card border-border">
            <CardContent className="p-8">
              <ContactForm showCategorySelection={true} />
            </CardContent>
          </Card>
        </div>
      </div>

      <ScrollToTop />
      <Footer />
    </div>
  );
};

export default AthleticTrainingCategory;
