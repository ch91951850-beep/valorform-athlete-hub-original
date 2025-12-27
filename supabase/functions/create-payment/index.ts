import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";

// Allowed origins for CORS
const ALLOWED_ORIGINS = [
  'https://xlsfqlezabkohyqoutac.lovableproject.com',
  'http://localhost:5173',
  'http://localhost:3000',
];

// Helper to get CORS headers based on origin
const getCorsHeaders = (origin: string | null) => {
  const isAllowed = origin && ALLOWED_ORIGINS.some(allowed => 
    origin === allowed || origin.endsWith('.lovableproject.com') || origin.endsWith('.lovable.app')
  );
  return {
    "Access-Control-Allow-Origin": isAllowed ? origin : ALLOWED_ORIGINS[0],
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  };
};

// Helper to mask email for logging
const maskEmail = (email: string): string => {
  if (!email || !email.includes("@")) return "[invalid]";
  return email.replace(/(.{2})(.*)(@.*)/, "$1***$3");
};

// Helper logging function for debugging (without PII)
const logStep = (step: string, details?: Record<string, unknown>) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[CREATE-PAYMENT] ${step}${detailsStr}`);
};

// Email validation regex
const emailRegex = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;

interface CartItem {
  priceId: string;
  quantity: number;
  name: string;
}

serve(async (req) => {
  const origin = req.headers.get("origin");
  const corsHeaders = getCorsHeaders(origin);

  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    logStep("Function started");

    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    if (!stripeKey) throw new Error("STRIPE_SECRET_KEY is not set");
    logStep("Stripe key verified");

    const { items, customerEmail } = await req.json();
    logStep("Request body parsed", { itemCount: items?.length });

    if (!items || !Array.isArray(items) || items.length === 0) {
      throw new Error("No items provided");
    }

    // Validate and limit items
    if (items.length > 50) {
      throw new Error("Too many items");
    }

    // Validate email if provided
    let sanitizedEmail: string | undefined;
    if (customerEmail) {
      if (typeof customerEmail !== "string" || customerEmail.length > 254 || !emailRegex.test(customerEmail)) {
        throw new Error("Invalid email format");
      }
      sanitizedEmail = customerEmail.trim().toLowerCase();
      logStep("Customer email validated", { masked: maskEmail(sanitizedEmail) });
    }

    const stripe = new Stripe(stripeKey, { apiVersion: "2025-08-27.basil" });

    // Build line items for Stripe checkout with validation
    const lineItems = items.map((item: CartItem) => {
      if (!item.priceId || typeof item.priceId !== "string") {
        throw new Error("Invalid price ID");
      }
      const quantity = Math.min(Math.max(1, Number(item.quantity) || 1), 100);
      return {
        price: item.priceId,
        quantity,
      };
    });
    logStep("Line items prepared", { count: lineItems.length });

    // Check if customer exists
    let customerId: string | undefined;
    if (sanitizedEmail) {
      const customers = await stripe.customers.list({ email: sanitizedEmail, limit: 1 });
      if (customers.data.length > 0) {
        customerId = customers.data[0].id;
        logStep("Existing customer found");
      }
    }

    // Create a one-time payment session
    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      customer_email: customerId ? undefined : sanitizedEmail,
      line_items: lineItems,
      mode: "payment",
      success_url: `${origin}/payment-success?session_id={CHECKOUT_SESSION_ID}${sanitizedEmail ? `&email=${encodeURIComponent(sanitizedEmail)}` : ''}`,
      cancel_url: `${origin}/checkout`,
      billing_address_collection: "required",
      payment_method_types: ["card", "link"],
      automatic_tax: { enabled: false },
      metadata: {
        items: JSON.stringify(items.slice(0, 10).map((item: CartItem) => ({
          name: String(item.name || '').slice(0, 100),
          priceId: item.priceId,
          quantity: item.quantity
        })))
      }
    });

    logStep("Checkout session created");

    return new Response(JSON.stringify({ url: session.url }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logStep("ERROR in create-payment", { message: errorMessage });
    return new Response(JSON.stringify({ error: errorMessage }), {
      headers: { ...getCorsHeaders(req.headers.get("origin")), "Content-Type": "application/json" },
      status: 500,
    });
  }
});
