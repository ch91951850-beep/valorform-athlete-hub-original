import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useCart } from "@/contexts/CartContext";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { useNavigate } from "react-router-dom";

const Checkout = () => {
  const { items, clearCart } = useCart();
  const [paymentMethod, setPaymentMethod] = useState("");
  const { toast } = useToast();
  const navigate = useNavigate();

  const handleCheckout = () => {
    if (!paymentMethod) {
      toast({
        title: "Please select a payment method",
        variant: "destructive",
      });
      return;
    }

    toast({
      title: "Order Confirmed!",
      description: `Your order has been placed. Payment method: ${paymentMethod}`,
    });
    
    clearCart();
    navigate("/");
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
      return total + price;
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
                      <h3 className="font-bold text-foreground">{item.name}</h3>
                      <p className="text-sm text-muted-foreground">{item.duration}</p>
                      {item.packType && (
                        <p className="text-sm text-muted-foreground">{item.packType}</p>
                      )}
                      <p className="text-lg font-bold text-primary mt-2">{item.price}</p>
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

            {/* Payment Method */}
            <div>
              <h2 className="text-2xl font-bold mb-6 text-foreground">Payment Method</h2>
              <Card className="bg-card border-border">
                <CardContent className="p-6">
                  <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod}>
                    <div className="space-y-4">
                      <div className="flex items-center space-x-3 p-3 rounded-md border border-border hover:border-primary transition-colors cursor-pointer">
                        <RadioGroupItem value="credit-card" id="credit-card" />
                        <Label htmlFor="credit-card" className="cursor-pointer text-foreground">Credit Card</Label>
                      </div>
                      <div className="flex items-center space-x-3 p-3 rounded-md border border-border hover:border-primary transition-colors cursor-pointer">
                        <RadioGroupItem value="debit-card" id="debit-card" />
                        <Label htmlFor="debit-card" className="cursor-pointer text-foreground">Debit Card</Label>
                      </div>
                      <div className="flex items-center space-x-3 p-3 rounded-md border border-border hover:border-primary transition-colors cursor-pointer">
                        <RadioGroupItem value="wise" id="wise" />
                        <Label htmlFor="wise" className="cursor-pointer text-foreground">Wise</Label>
                      </div>
                      <div className="flex items-center space-x-3 p-3 rounded-md border border-border hover:border-primary transition-colors cursor-pointer">
                        <RadioGroupItem value="revolut" id="revolut" />
                        <Label htmlFor="revolut" className="cursor-pointer text-foreground">Revolut</Label>
                      </div>
                      <div className="flex items-center space-x-3 p-3 rounded-md border border-border hover:border-primary transition-colors cursor-pointer">
                        <RadioGroupItem value="bank-transfer" id="bank-transfer" />
                        <Label htmlFor="bank-transfer" className="cursor-pointer text-foreground">Bank Transfer</Label>
                      </div>
                      <div className="flex items-center space-x-3 p-3 rounded-md border border-border hover:border-primary transition-colors cursor-pointer">
                        <RadioGroupItem value="google-pay" id="google-pay" />
                        <Label htmlFor="google-pay" className="cursor-pointer text-foreground">Google Pay</Label>
                      </div>
                      <div className="flex items-center space-x-3 p-3 rounded-md border border-border hover:border-primary transition-colors cursor-pointer">
                        <RadioGroupItem value="apple-pay" id="apple-pay" />
                        <Label htmlFor="apple-pay" className="cursor-pointer text-foreground">Apple Pay</Label>
                      </div>
                    </div>
                  </RadioGroup>

                  <Button 
                    onClick={handleCheckout} 
                    className="w-full mt-6 shadow-accent-glow"
                    size="lg"
                  >
                    Complete Purchase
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
