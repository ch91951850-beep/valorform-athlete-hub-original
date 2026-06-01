import { serve } from "https://deno.land/std@0.190.0/http/server.ts";

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

// Escape user-supplied content before interpolating into HTML email bodies.
function escapeHtml(input: unknown): string {
  if (input === null || input === undefined) return "";
  return String(input)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

interface BookingNotificationRequest {
  bookingId: string;
  userEmail: string;
  userName: string;
  sessionType: string;
  sessionDate: string;
  sessionTime: string;
  notes?: string;
}

const sessionTypeLabels: Record<string, string> = {
  gym_training: "Gym Training",
  nutrition: "Nutrition Consultation",
  psychology: "Psychology Session",
  performance_diagnostic: "Performance Diagnostic",
  football_training: "Football Training",
  lactate_test: "Lactate Test",
  vo2_max: "VO2 Max Test",
};

const handler = async (req: Request): Promise<Response> => {
  console.log("Booking notification function called");

  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const {
      bookingId,
      userEmail,
      userName,
      sessionType,
      sessionDate,
      sessionTime,
      notes,
    }: BookingNotificationRequest = await req.json();

    console.log("Processing booking notification for:", userEmail);

    const sessionLabel = sessionTypeLabels[sessionType] || sessionType;
    const formattedDate = new Date(sessionDate).toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });

    // Send confirmation email to user
    const userEmailResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${RESEND_API_KEY}`,
      },
      body: JSON.stringify({
        from: "Valorform <onboarding@resend.dev>",
        to: [userEmail],
        subject: "Your Session Booking Confirmation - Valorform",
        html: `
          <!DOCTYPE html>
          <html>
          <head>
            <style>
              body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
              .container { max-width: 600px; margin: 0 auto; padding: 20px; }
              .header { background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
              .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
              .booking-details { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #6366f1; }
              .detail-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #eee; }
              .detail-label { font-weight: bold; color: #666; }
              .detail-value { color: #333; }
              .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="header">
                <h1>Booking Confirmed! 🎉</h1>
              </div>
              <div class="content">
                <p>Hi ${escapeHtml(userName) || "there"},</p>
                <p>Great news! Your training session has been successfully booked. Here are the details:</p>
                
                <div class="booking-details">
                  <div class="detail-row">
                    <span class="detail-label">Session Type:</span>
                    <span class="detail-value">${escapeHtml(sessionLabel)}</span>
                  </div>
                  <div class="detail-row">
                    <span class="detail-label">Date:</span>
                    <span class="detail-value">${escapeHtml(formattedDate)}</span>
                  </div>
                  <div class="detail-row">
                    <span class="detail-label">Time:</span>
                    <span class="detail-value">${escapeHtml(sessionTime)}</span>
                  </div>
                  ${notes ? `
                  <div class="detail-row">
                    <span class="detail-label">Notes:</span>
                    <span class="detail-value">${escapeHtml(notes)}</span>
                  </div>
                  ` : ""}
                  <div class="detail-row">
                    <span class="detail-label">Status:</span>
                    <span class="detail-value" style="color: #f59e0b;">Pending Confirmation</span>
                  </div>
                </div>
                
                <p>Our team will review your booking and confirm it shortly. You'll receive another email once it's confirmed.</p>
                
                <p><strong>What's Next?</strong></p>
                <ul>
                  <li>Save this email for your records</li>
                  <li>Arrive 10 minutes before your scheduled time</li>
                  <li>Wear comfortable athletic clothing</li>
                  <li>Bring water and a towel</li>
                </ul>
                
                <p>If you need to cancel or reschedule, please visit your dashboard at least 24 hours before the session.</p>
                
                <p>See you soon!</p>
                <p><strong>The Valorform Team</strong></p>
              </div>
              <div class="footer">
                <p>© ${new Date().getFullYear()} Valorform. All rights reserved.</p>
                <p>Built on Science. Driven by You.</p>
              </div>
            </div>
          </body>
          </html>
        `,
      }),
    });

    const userEmailResult = await userEmailResponse.json();
    console.log("User email sent successfully:", userEmailResult);

    // Also notify admin about new booking
    const adminEmailResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${RESEND_API_KEY}`,
      },
      body: JSON.stringify({
        from: "Valorform Bookings <onboarding@resend.dev>",
        to: ["admin@valorform.com"], // Replace with actual admin email
        subject: `New Booking: ${escapeHtml(sessionLabel)} - ${escapeHtml(formattedDate)}`,
        html: `
          <!DOCTYPE html>
          <html>
          <head>
            <style>
              body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
              .container { max-width: 600px; margin: 0 auto; padding: 20px; }
              .header { background: #1a1a2e; color: white; padding: 20px; text-align: center; }
              .content { background: #f9f9f9; padding: 20px; }
              .booking-details { background: white; padding: 15px; border-radius: 8px; margin: 15px 0; }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="header">
                <h2>New Booking Request</h2>
              </div>
              <div class="content">
                <div class="booking-details">
                  <p><strong>Client:</strong> ${escapeHtml(userName) || "Not provided"}</p>
                  <p><strong>Email:</strong> ${escapeHtml(userEmail)}</p>
                  <p><strong>Session:</strong> ${escapeHtml(sessionLabel)}</p>
                  <p><strong>Date:</strong> ${escapeHtml(formattedDate)}</p>
                  <p><strong>Time:</strong> ${escapeHtml(sessionTime)}</p>
                  ${notes ? `<p><strong>Notes:</strong> ${escapeHtml(notes)}</p>` : ""}
                  <p><strong>Booking ID:</strong> ${escapeHtml(bookingId)}</p>
                </div>
                <p>Please review and confirm this booking in the admin dashboard.</p>
              </div>
            </div>
          </body>
          </html>
        `,
      }),
    });

    const adminEmailResult = await adminEmailResponse.json();
    console.log("Admin notification sent:", adminEmailResult);

    return new Response(
      JSON.stringify({ 
        success: true, 
        userEmail: userEmailResult,
        adminEmail: adminEmailResult 
      }),
      {
        status: 200,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("Error in booking notification function:", errorMessage);
    return new Response(
      JSON.stringify({ error: errorMessage }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

serve(handler);
