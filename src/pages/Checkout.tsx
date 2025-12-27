import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useCart } from "@/contexts/CartContext";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, CreditCard, Trash2 } from "lucide-react";
import { getStripePriceId, normalizeDuration, normalizePackType } from "@/lib/stripePrices";
import { z } from "zod";

// Email validation schema
const emailSchema = z.string()
  .trim()
  .email({ message: "Please enter a valid email address" })
  .max(254, { message: "Email must be less than 254 characters" });

const Checkout = () => {
  const { items, clearCart, removeItem } = useCart();
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();

  const handleCheckout = async () => {
    // Validate email with zod
    const emailResult = emailSchema.safeParse(email);
    if (!emailResult.success) {
      toast({
        title: "Please enter a valid email",
        description: emailResult.error.errors[0]?.message || "We need your email to send you the confirmation.",
        variant: "destructive",
      });
      return;
    }

    const validatedEmail = emailResult.data;

    // Build Stripe line items
    const stripeItems = items.map(item => {
      // Try to get the price ID from the item or look it up
      let priceId = item.priceId;
      
      if (!priceId && item.packType && item.duration) {
        const normalizedDuration = normalizeDuration(item.duration);
        const normalizedPackType = normalizePackType(item.packType);
        priceId = getStripePriceId(item.category, normalizedPackType, normalizedDuration) || undefined;
      }

      if (!priceId) {
        console.warn(`No price ID found for item: ${item.name}`, item);
      }

      return {
        priceId,
        quantity: item.quantity,
        name: item.name,
      };
    });

    // Check if all items have price IDs
    const itemsWithoutPriceId = stripeItems.filter(item => !item.priceId);
    if (itemsWithoutPriceId.length > 0) {
      toast({
        title: "Some items cannot be processed",
        description: `Please contact support for: ${itemsWithoutPriceId.map(i => i.name).join(", ")}`,
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);

    try {
      const { data, error } = await supabase.functions.invoke("create-payment", {
        body: {
          items: stripeItems,
          customerEmail: validatedEmail,
        },
      });

      if (error) {
        throw error;
      }

      if (data?.url) {
        // Open Stripe checkout in new tab
        window.open(data.url, "_blank");
        toast({
          title: "Redirecting to payment",
          description: "A new tab has been opened for secure payment.",
        });
      } else {
        throw new Error("No checkout URL received");
      }
    } catch (error) {
      console.error("Checkout error:", error);
      toast({
        title: "Checkout failed",
        description: error instanceof Error ? error.message : "Please try again later.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="pt-32 pb-20 px-4">
          <div className="container mx-auto max-w-2xl text-center">
            <h1 className="text-4xl font-bold mb-6 text-foreground">Your cart is empty</h1>
            <Button onClick={() => navigate("/view-plans")}>View Plans</Button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const calculateTotal = () => {
    return items.reduce((total, item) => {
      const price = parseFloat(item.price.replace(/[£,]/g, ''));
      return total + price * item.quantity;
    }, 0);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <h1 className="text-5xl md:text-6xl font-bold mb-12 text-foreground">
            Checkout
          </h1>

          <div className="grid md:grid-cols-2 gap-8">
            {/* Order Summary */}
            <div>
              <h2 className="text-2xl font-bold mb-6 text-foreground">Order Summary</h2>
              <div className="space-y-4">
                {items.map((item) => (
                  <Card key={item.id} className="bg-card border-border">
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-bold text-foreground">{item.name}</h3>
                          <p className="text-sm text-muted-foreground">{item.duration}</p>
                          {item.packType && (
                            <p className="text-sm text-muted-foreground">{item.packType}</p>
                          )}
                          <p className="text-lg font-bold text-primary mt-2">{item.price}</p>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => removeItem(item.id)}
                          className="text-muted-foreground hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
              
              <Card className="bg-card border-border mt-6">
                <CardContent className="p-6">
                  <div className="flex justify-between items-center text-xl font-bold">
                    <span className="text-foreground">Total:</span>
                    <span className="text-primary">£{calculateTotal().toFixed(2)}</span>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Payment Section */}
            <div>
              <h2 className="text-2xl font-bold mb-6 text-foreground">Your Details</h2>
              <Card className="bg-card border-border">
                <CardContent className="p-6 space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-foreground">Email Address</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="your@email.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="bg-background"
                      maxLength={254}
                    />
                    <p className="text-xs text-muted-foreground">
                      We'll send your confirmation and training details to this email.
                    </p>
                  </div>

                  <div className="bg-muted/50 rounded-lg p-4">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <CreditCard className="h-4 w-4" />
                      <span>Secure payment powered by Stripe</span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">
                      You'll be redirected to Stripe's secure payment page to complete your purchase.
                    </p>
                  </div>

                  <Button 
                    onClick={handleCheckout} 
                    className="w-full shadow-accent-glow"
                    size="lg"
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <CreditCard className="mr-2 h-4 w-4" />
                        Proceed to Payment
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>

      <ScrollToTop />
      <Footer />
    </div>
  );
};

export default Checkout;