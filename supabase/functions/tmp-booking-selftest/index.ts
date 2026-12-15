// Temporary: runs the paid-booking path for one test booking. Admin only. Removed after the check.
import { createClient } from "npm:@supabase/supabase-js@2.57.2";
import { confirmPaidBooking } from "../_shared/booking-email.ts";

Deno.serve(async (req) => {
  const url = Deno.env.get("SUPABASE_URL")!;
  const authHeader = req.headers.get("Authorization") || "";
  const token = authHeader.replace(/^Bearer\s+/i, "");
  const caller = createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: authHeader } } });
  const { data } = await caller.auth.getClaims(token);
  const sub = data?.claims?.sub;
  if (!sub) return new Response("unauthorized", { status: 401 });
  const { data: isAdmin } = await caller.rpc("has_role", { _user_id: sub, _role: "admin" });
  if (!isAdmin) return new Response("forbidden", { status: 403 });
  const { bookingId, probe } = await req.json();
  if (probe) {
    const out: Record<string, unknown> = {};
    const send = async (label: string, from: string, extra: Record<string, string>, body: Record<string, unknown>) => {
      const r = await fetch("https://connector-gateway.lovable.dev/resend/emails", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${Deno.env.get("LOVABLE_API_KEY") ?? ""}`, "X-Connection-Api-Key": Deno.env.get("RESEND_API_KEY") ?? "", ...extra },
        body: JSON.stringify({ from, to: ["delivered@resend.dev"], subject: "Valorform booking email check", html: "<p>check</p>", ...body }),
      });
      const j = await r.json().catch(() => ({}));
      out[label] = { status: r.status, keys: Object.keys(j), name: j?.name, type: j?.type, hasId: !!j?.id };
    };
    await send("newsletter_plain", "Valorform <newsletter@valorform.com>", {}, {});
    await send("booking_plain", "Valorform <booking@valorform.com>", {}, {});
    await send("booking_reply", "Valorform <booking@valorform.com>", {}, { reply_to: "inquiry@valorform.com" });
    await send("booking_idem", "Valorform <booking@valorform.com>", { "Idempotency-Key": `probe-${crypto.randomUUID()}` }, {});
    return new Response(JSON.stringify(out), { headers: { "Content-Type": "application/json" } });
  }
  const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
  await confirmPaidBooking(admin, { id: "selftest", metadata: { booking_id: bookingId } });
  const { data: row } = await admin.from("session_bookings").select("status, paid_at").eq("id", bookingId).maybeSingle();
  return new Response(JSON.stringify(row), { headers: { "Content-Type": "application/json" } });
});
