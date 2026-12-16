// Booking emails. The recipient and every detail are read from the stored
// booking — callers pass only the booking row they loaded with a backend key.
import { bookingConfirmed, sessionTypeLabels, normalizeLang, dateLocale } from "./email-i18n.ts";
import { BOOKING_ALERT_TO, BOOKING_FROM, BOOKING_REPLY_TO } from "./booking-email-config.ts";

const RESEND_GATEWAY_URL = "https://connector-gateway.lovable.dev/resend/emails";

export interface BookingRow {
  id: string;
  user_id: string | null;
  guest_name: string | null;
  guest_email: string | null;
  guest_phone: string | null;
  session_type: string;
  session_date: string;
  session_time: string;
  notes: string | null;
  language: string | null;
  status: string;
  offer_key?: string | null;
}

export const BOOKING_COLUMNS =
  "id, user_id, guest_name, guest_email, guest_phone, session_type, session_date, session_time, notes, language, status, offer_key";

function escapeHtml(input: unknown): string {
  if (input === null || input === undefined) return "";
  return String(input)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

// deno-lint-ignore no-explicit-any
export async function bookingContact(admin: any, booking: BookingRow): Promise<{ email: string | null; name: string }> {
  if (booking.guest_email) return { email: booking.guest_email, name: booking.guest_name || "" };
  if (!booking.user_id) return { email: null, name: booking.guest_name || "" };
  const { data: owner } = await admin.auth.admin.getUserById(booking.user_id);
  const { data: profile } = await admin.from("profiles").select("full_name").eq("user_id", booking.user_id).maybeSingle();
  return { email: owner?.user?.email ?? null, name: booking.guest_name || profile?.full_name || "" };
}

/** Noon UTC keeps the calendar day the same in every time zone. */
const dayOf = (date: string) => new Date(`${date}T12:00:00Z`);

// deno-lint-ignore no-explicit-any
export async function sendBookingConfirmedEmail(admin: any, booking: BookingRow): Promise<{ ok: boolean; status: number }> {
  const key = Deno.env.get("RESEND_API_KEY");
  const lovableKey = Deno.env.get("LOVABLE_API_KEY");
  const { email, name } = await bookingContact(admin, booking);
  if (!key || !lovableKey || !email) return { ok: false, status: 0 };
  const lang = normalizeLang(booking.language);
  const t = bookingConfirmed[lang];
  const sessionLabel = sessionTypeLabels[lang][booking.session_type] || sessionTypeLabels.en[booking.session_type] || booking.session_type;
  const formattedDate = dayOf(booking.session_date).toLocaleDateString(dateLocale(lang), {
    weekday: "long", year: "numeric", month: "long", day: "numeric", timeZone: "UTC",
  });
  const time = booking.session_time.slice(0, 5);
  const row = (label: string, value: string) =>
    `<tr><td style="padding:10px 0;border-bottom:1px solid #eee;font-weight:bold;color:#666;">${label}</td><td style="padding:10px 0;border-bottom:1px solid #eee;text-align:right;color:#333;">${value}</td></tr>`;
  const html = `<!DOCTYPE html>
<html lang="${lang}"><head><meta charset="utf-8"></head>
<body style="font-family:Arial,sans-serif;line-height:1.6;color:#333;">
  <div style="max-width:600px;margin:0 auto;padding:20px;">
    <div style="background:#1a1a1a;color:#ffffff;padding:30px;text-align:center;border-radius:10px 10px 0 0;">
      <h1 style="margin:0 0 6px;">${t.heading}</h1>
      <p style="margin:0;">${t.subheading}</p>
    </div>
    <div style="background:#f9f9f9;padding:30px;border-radius:0 0 10px 10px;">
      <p>${t.hi(escapeHtml(name))}</p>
      <p>${t.intro}</p>
      <table style="width:100%;background:#ffffff;padding:10px 20px;border-radius:8px;border-left:4px solid #f97316;border-collapse:collapse;">
        ${row(t.labels.sessionType, escapeHtml(sessionLabel))}
        ${row(t.labels.date, escapeHtml(formattedDate))}
        ${row(t.labels.time, escapeHtml(time))}
        ${booking.notes ? row(t.labels.notes, escapeHtml(booking.notes)) : ""}
        ${row(t.labels.status, `✓ ${t.confirmedBadge}`)}
      </table>
      <p>Valorform, Adalbert-Stifter-Str. 13, 85540 Haar-Ottendichl</p>
      <p><strong>${t.beforeTitle}</strong></p>
      <ul>${t.beforeBullets.map((b) => `<li>${b}</li>`).join("")}</ul>
      <p><strong>${t.rescheduleTitle}</strong></p>
      <p>${t.rescheduleBody}</p>
      <p>${t.closing}</p>
      <p><strong>${t.team}</strong></p>
    </div>
    <p style="text-align:center;margin-top:20px;color:#666;font-size:12px;">© ${new Date().getFullYear()} Valorform · ${t.tagline}</p>
  </div>
</body></html>`;
  // Resend is reached through the project's connection, like the newsletter.
  const res = await fetch(RESEND_GATEWAY_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${lovableKey}`,
      "X-Connection-Api-Key": key,
      "Idempotency-Key": `booking-confirmed-${booking.id}`,
    },
    body: JSON.stringify({ from: BOOKING_FROM, to: [email], reply_to: BOOKING_REPLY_TO, subject: t.subject, html }),
  });
  if (!res.ok) {
    // Only the error's kind is logged: its text can contain an address.
    const kind = await res.clone().json().then((b) => String(b?.name || b?.error || "")).catch(() => "");
    console.error("booking confirmation email refused", res.status, kind.slice(0, 60));
  }
  await res.body?.cancel();
  return { ok: res.ok, status: res.status };
}

/** Sends the booking alert to the configured business inbox. */
// deno-lint-ignore no-explicit-any
export async function notifyOwnerOfBooking(admin: any, booking: BookingRow, problem?: string): Promise<void> {
  const resendKey = Deno.env.get("RESEND_API_KEY");
  const lovableKey = Deno.env.get("LOVABLE_API_KEY");
  if (!resendKey || !lovableKey) {
    console.error("booking owner notification not sent: email provider configuration missing");
    return;
  }

  try {
    const { email, name } = await bookingContact(admin, booking);
    const service = sessionTypeLabels.en[booking.session_type] || booking.session_type;
    const day = dayOf(booking.session_date).toLocaleDateString("en-GB", {
      weekday: "long", year: "numeric", month: "long", day: "numeric", timeZone: "UTC",
    });
    const lines = [
      problem ? `ATTENTION: ${problem}` : "A client booked and paid for an appointment.",
      "",
      `Service: ${service}${booking.offer_key ? ` (${booking.offer_key})` : ""}`,
      `Date: ${day}`,
      `Time: ${booking.session_time.slice(0, 5)}`,
      `Client: ${name || "—"}`,
      `Email: ${email || "—"}`,
      `Phone: ${booking.guest_phone || "—"}`,
      `Language: ${booking.language || "en"}`,
      booking.notes ? `Notes: ${booking.notes}` : "",
      "",
      `Booking ID: ${booking.id}`,
    ].filter((l, i, all) => l !== "" || all[i - 1] !== "");
    const res = await fetch(RESEND_GATEWAY_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${lovableKey}`,
        "X-Connection-Api-Key": resendKey,
        "Idempotency-Key": `booking-${booking.id}-${problem ? "problem" : "paid"}`,
      },
      body: JSON.stringify({
        from: BOOKING_FROM,
        to: [BOOKING_ALERT_TO],
        ...(email ? { reply_to: email } : {}),
        subject: problem ? "Paid booking needs your attention" : "New paid booking",
        text: lines.join("\n"),
      }),
    });
    if (!res.ok) {
      const kind = await res.clone().json().then((b) => String(b?.name || b?.error || "")).catch(() => "");
      console.error("booking owner notification refused", res.status, kind.slice(0, 60));
    } else {
      console.log("booking owner notification sent", JSON.stringify({ status: res.status }));
    }
    await res.body?.cancel();
  } catch (e) {
    console.error("booking owner notification failed:", e instanceof Error ? e.name : "unknown");
  }
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Called by the payment webhook once Stripe reports the money as received.
 * Reserves the time for good and tells the client and the owner — once, even
 * if Stripe delivers the event several times.
 */
// deno-lint-ignore no-explicit-any
export async function confirmPaidBooking(admin: any, session: { id: string; metadata?: Record<string, string> | null }): Promise<void> {
  const bookingId = session.metadata?.booking_id;
  if (!bookingId || !UUID_RE.test(bookingId)) return;
  const paidAt = new Date().toISOString();
  const { data: rows, error } = await admin
    .from("session_bookings")
    .update({ status: "confirmed", paid_at: paidAt, stripe_session_id: session.id })
    .eq("id", bookingId)
    .in("status", ["awaiting_payment", "cancelled"])
    .is("paid_at", null)
    .select(BOOKING_COLUMNS);
  if (error) {
    // The hold ran out and someone else took the time before this payment arrived.
    const { data: late } = await admin
      .from("session_bookings")
      .update({ paid_at: paidAt, stripe_session_id: session.id })
      .eq("id", bookingId)
      .is("paid_at", null)
      .select(BOOKING_COLUMNS);
    if (late?.[0]) {
      await notifyOwnerOfBooking(admin, late[0] as BookingRow, "This client paid, but the time was no longer free. Please contact them to agree a new time or refund.");
    }
    console.error("paid booking could not be confirmed:", error.code || "unknown");
    return;
  }
  const booking = rows?.[0] as BookingRow | undefined;
  if (!booking) return; // already handled by an earlier delivery
  const mail = await sendBookingConfirmedEmail(admin, booking);
  console.log("booking confirmation email", JSON.stringify(mail));
  await notifyOwnerOfBooking(admin, booking);
}
