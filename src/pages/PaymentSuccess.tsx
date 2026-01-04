import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ScrollToTop } from "@/components/ScrollToTop";
import { Button } from "@/components/ui/button";
import { CheckCircle, Loader2 } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useEffect, useState, useRef } from "react";
import { useCart, CartItem } from "@/contexts/CartContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { z } from "zod";
import { useTranslation } from "react-i18next";

// Email validation schema
const emailSchema = z.string()
  .trim()
  .toLowerCase()
  .email()
  .max(254);

const PaymentSuccess = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { items, clearCart } = useCart();
  const [emailSent, setEmailSent] = useState(false);
  const [sending, setSending] = useState(false);
  const emailSentRef = useRef(false);

  // Send confirmation email and clear cart on successful payment
  useEffect(() => {
    const sendConfirmationEmail = async () => {
      // Prevent duplicate sends
      if (emailSentRef.current || emailSent || sending) return;
      
      const sessionId = searchParams.get("session_id");
      const customerEmailParam = searchParams.get("email");
      
      if (!sessionId) {
        clearCart();
        return;
      }

      // Validate email from URL params
      const emailResult = emailSchema.safeParse(customerEmailParam);
      if (!emailResult.success) {
        // No valid email available, just clear cart
        clearCart();
        return;
      }

      const customerEmail = emailResult.data;

      // Only send if we have items in the cart
      if (items.length === 0) {
        return;
      }

      emailSentRef.current = true;
      setSending(true);

      try {
        // Calculate total
        const total = items.reduce((sum, item) => {
          const priceNum = parseFloat(item.price.replace(/[£$€,]/g, ''));
          return sum + (priceNum * item.quantity);
        }, 0);

        const { error } = await supabase.functions.invoke('send-order-confirmation', {
          body: {
            customerEmail,
            items: items.map((item: CartItem) => ({
              name: item.name,
              price: item.price,
              duration: item.duration,
              quantity: item.quantity,
            })),
            total: `£${total.toFixed(2)}`,
          },
        });

        if (error) {
          console.error("Failed to send confirmation email");
        } else {
          setEmailSent(true);
          toast.success(t("paymentSuccess.confirmationSent"));
        }
      } catch (err) {
        console.error("Error sending confirmation email");
      } finally {
        setSending(false);
        clearCart();
      }
    };

    sendConfirmationEmail();
  }, [items, clearCart, searchParams, emailSent, sending]);

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-2xl text-center">
          <div className="mb-8 flex justify-center">
            {sending ? (
              <Loader2 className="w-24 h-24 text-primary animate-spin" />
            ) : (
              <CheckCircle className="w-24 h-24 text-green-500" />
            )}
          </div>
          
          <h1 className="text-4xl md:text-5xl font-bold mb-6 text-foreground">
            {t("paymentSuccess.title")}
          </h1>
          
          <p className="text-xl text-muted-foreground mb-8">
            {t("paymentSuccess.thankYou")}
            {emailSent ? ` ${t("paymentSuccess.emailSent")}` : "."}
          </p>
          
          <p className="text-muted-foreground mb-8">
            {t("paymentSuccess.teamContact")}
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              onClick={() => navigate("/")}
              size="lg"
              className="shadow-accent-glow"
            >
              {t("paymentSuccess.returnHome")}
            </Button>
            <Button 
              onClick={() => navigate("/view-plans")}
              variant="outline"
              size="lg"
            >
              {t("paymentSuccess.viewMorePlans")}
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
