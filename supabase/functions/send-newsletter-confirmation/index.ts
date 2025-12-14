import { serve } from "https://deno.land/std@0.190.0/http/server.ts";

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface ConfirmationRequest {
  email: string;
}

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { email }: ConfirmationRequest = await req.json();
    console.log("Sending confirmation email to:", email);

    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${RESEND_API_KEY}`,
      },
      body: JSON.stringify({
        from: "Valorform <onboarding@resend.dev>",
        to: [email],
        subject: "Welcome to Valorform Newsletter! 🏆",
        html: `
          <!DOCTYPE html>
          <html>
          <head>
            <style>
              body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
              .container { max-width: 600px; margin: 0 auto; padding: 20px; }
              .header { background: linear-gradient(135deg, #f97316, #ea580c); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
              .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
              .highlight { color: #f97316; font-weight: bold; }
              .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="header">
                <h1>Welcome to Valorform! 🏆</h1>
              </div>
              <div class="content">
                <p>Hi there,</p>
                <p>Thank you for subscribing to the <span class="highlight">Valorform Newsletter</span>!</p>
                <p>You're now part of an exclusive community dedicated to becoming better athletes. Here's what you'll receive:</p>
                <ul>
                  <li><strong>🧠 Psychology:</strong> Mental performance tips and mindset strategies</li>
                  <li><strong>🥗 Nutrition:</strong> Diet hacks and meal optimization</li>
                  <li><strong>💪 Fitness Training:</strong> Workout tips and recovery techniques</li>
                  <li><strong>⚽ Football Training:</strong> Sport-specific drills and tactics</li>
                </ul>
                <p>You'll receive <strong>daily emails</strong> rotating between these topics, each packed with actionable tips to elevate your performance.</p>
                <p>Get ready to transform your athletic journey!</p>
                <p>Best regards,<br><span class="highlight">The Valorform Team</span></p>
              </div>
              <div class="footer">
                <p>© 2024 Valorform. All rights reserved.</p>
              </div>
            </div>
          </body>
          </html>
        `,
      }),
    });

    const emailResponse = await response.json();
    console.log("Confirmation email sent successfully:", emailResponse);

    return new Response(JSON.stringify({ success: true, emailResponse }), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        ...corsHeaders,
      },
    });
  } catch (error: any) {
    console.error("Error in send-newsletter-confirmation function:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

serve(handler);
