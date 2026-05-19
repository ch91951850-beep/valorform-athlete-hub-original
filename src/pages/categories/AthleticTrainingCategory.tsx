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

  // Base prices are stored as GBP equivalents of the EUR target so that
  // EUR display lands at the intended price (1 Session ≈ €95) via live rates.
  // Solo: €95 / €90 / €85 / €80 per session (5/10/20 packs).
  const soloPricing = [
    { name: "1 Session", gbp: 81 },
    { name: "5 Pack", gbp: 385, savingsGbp: 20 },
    { name: "10 Pack", gbp: 726, savingsGbp: 84 },
    { name: "20 Pack", gbp: 1368, savingsGbp: 252 },
  ];
  // Dual: ~50% more shared; per-person savings vs solo.
  const dualForcePricing = [
    { name: "1 Session", gbp: 124, savingsGbp: 0 },
    { name: "5 Pack", gbp: 598, savingsGbp: 22 },
    { name: "10 Pack", gbp: 1132, savingsGbp: 108 },
    { name: "20 Pack", gbp: 2136, savingsGbp: 344 },
  ];
  // Trio: ~85% more shared.
  const eliteTrioPricing = [
    { name: "1 Session", gbp: 154, savingsGbp: 0 },
    { name: "5 Pack", gbp: 744, savingsGbp: 26 },
    { name: "10 Pack", gbp: 1402, savingsGbp: 138 },
    { name: "20 Pack", gbp: 2650, savingsGbp: 430 },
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
