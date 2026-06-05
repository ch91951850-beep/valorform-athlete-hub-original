import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

async function requireAdmin(req: Request): Promise<{ ok: true } | { ok: false; res: Response }> {
  const authHeader = req.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    return { ok: false, res: new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: { "Content-Type": "application/json", ...corsHeaders } }) };
  }
  const token = authHeader.replace("Bearer ", "");
  const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { global: { headers: { Authorization: authHeader } } });
  const { data, error } = await supabase.auth.getClaims(token);
  const userId = data?.claims?.sub;
  if (error || !userId) {
    return { ok: false, res: new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: { "Content-Type": "application/json", ...corsHeaders } }) };
  }
  const { data: isAdmin } = await supabase.rpc("has_role", { _user_id: userId, _role: "admin" });
  if (!isAdmin) {
    return { ok: false, res: new Response(JSON.stringify({ error: "Forbidden" }), { status: 403, headers: { "Content-Type": "application/json", ...corsHeaders } }) };
  }
  return { ok: true };
}

function escapeHtml(input: unknown): string {
  if (input === null || input === undefined) return "";
  return String(input)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

interface BookingConfirmationRequest {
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
  console.log("Booking confirmation function called");

  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const auth = await requireAdmin(req);
  if (!auth.ok) return auth.res;

  try {
    const {
      bookingId,
      userEmail,
      userName,
      sessionType,
      sessionDate,
      sessionTime,
      notes,
    }: BookingConfirmationRequest = await req.json();

    console.log("Processing booking confirmation for:", userEmail);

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
        subject: "Your Session is Confirmed! - Valorform",
        html: `
          <!DOCTYPE html>
          <html>
          <head>
            <style>
              body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
              .container { max-width: 600px; margin: 0 auto; padding: 20px; }
              .header { background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
              .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
              .booking-details { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #10b981; }
              .detail-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #eee; }
              .detail-label { font-weight: bold; color: #666; }
              .detail-value { color: #333; }
              .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
              .confirmed-badge { background: #10b981; color: white; padding: 8px 16px; border-radius: 20px; display: inline-block; margin: 10px 0; }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="header">
                <h1>Session Confirmed! ✅</h1>
                <p>Your training session has been approved</p>
              </div>
              <div class="content">
                <p>Hi ${escapeHtml(userName) || "there"},</p>
                <p>Great news! Your training session has been <strong>confirmed</strong> by our team. We're looking forward to seeing you!</p>
                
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
                    <span class="confirmed-badge">✓ CONFIRMED</span>
                  </div>
                </div>
                
                <p><strong>Before Your Session:</strong></p>
                <ul>
                  <li>📍 Arrive 10 minutes early to check in</li>
                  <li>👟 Wear comfortable athletic clothing and shoes</li>
                  <li>💧 Bring water and a towel</li>
                  <li>🍌 Have a light meal 1-2 hours before</li>
                </ul>
                
                <p><strong>Need to Reschedule?</strong></p>
                <p>If you can't make it, please cancel or reschedule at least 24 hours in advance through your dashboard.</p>
                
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
    console.log("Confirmation email sent successfully:", userEmailResult);

    return new Response(
      JSON.stringify({ 
        success: true, 
        userEmail: userEmailResult
      }),
      {
        status: 200,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("Error in booking confirmation function:", errorMessage);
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
