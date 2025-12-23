import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { Button } from "@/components/ui/button";
import { CheckCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { useCart } from "@/contexts/CartContext";

const PaymentSuccess = () => {
  const navigate = useNavigate();
  const { clearCart } = useCart();

  // Clear cart on successful payment
  useEffect(() => {
    clearCart();
  }, [clearCart]);

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-2xl text-center">
          <div className="mb-8 flex justify-center">
            <CheckCircle className="w-24 h-24 text-green-500" />
          </div>
          
          <h1 className="text-4xl md:text-5xl font-bold mb-6 text-foreground">
            Payment Successful!
          </h1>
          
          <p className="text-xl text-muted-foreground mb-8">
            Thank you for your purchase. Your training plan has been confirmed and you will receive a confirmation email shortly.
          </p>
          
          <p className="text-muted-foreground mb-8">
            Our team will be in touch within 24 hours to schedule your first session and discuss your training goals.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              onClick={() => navigate("/")}
              size="lg"
              className="shadow-accent-glow"
            >
              Return to Home
            </Button>
            <Button 
              onClick={() => navigate("/view-plans")}
              variant="outline"
              size="lg"
            >
              View More Plans
            </Button>
          </div>
        </div>
      </div>

      <ScrollToTop />
      <Footer />
    </div>
  );
};

export default PaymentSuccess;