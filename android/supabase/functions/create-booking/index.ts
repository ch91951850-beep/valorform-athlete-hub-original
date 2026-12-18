// create-booking: the booking page's only write path, for guests and signed-in
// clients alike. It holds the chosen time, opens a Stripe payment page for the
// booked offer and returns its address. The time is reserved for good only
// when the payment webhook reports the money as received.
import Stripe from "https://esm.sh/stripe@18.5.0?target=denonext";
import { createClient } from "npm:@supabase/supabase-js@2";
import { z } from "https://esm.sh/zod@3.25.76";
import { DEFAULT_ORIGIN, resolveAllowedOrigin } from "../_shared/allowed-origin.ts";
import { BOOKING_OFFERS, CHECKOUT_MINUTES, HOLD_MINUTES } from "../_shared/booking-offers.ts";
import { signBookingRelease, verifyBookingRelease } from "../_shared/booking-release.ts";
import { buildProcessingFeeLine, CARD_VERIFICATION } from "../_shared/processing-fee.ts";

const ADMIN_EMAIL = "admin@valorform.com";
const LANGS = ["en", "de", "pl", "nl"] as const;
/** Only a verified account may query its own open appointment count. */
const MAX_OPEN_PER_ACCOUNT = 3;

const cors = (origin: string | null) => ({
  "Access-Control-Allow-Origin": resolveAllowedOrigin(origin) ?? DEFAULT_ORIGIN,
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin",
});

const Body = z.object({
  offer: z.string().max(40).refine((v) => Object.prototype.hasOwnProperty.call(BOOKING_OFFERS, v), "unknown offer"),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  time: z.string().regex(/^([01]\d|2[0-3]):00$/),
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().toLowerCase().email().max(254),
  phone: z.string().trim().min(6).max(32).regex(/^[\d+\-\s()/.]+$/),
  notes: z.string().trim().max(1000).optional(),
  language: z.enum(LANGS).catch("en"),
  // Hidden field people leave empty.
  website: z.string().max(0).optional(),
});

const Release = z.object({ release: z.string().uuid(), releaseToken: z.string().regex(/^[a-f0-9]{64}$/) }).strict();

Deno.serve(async (req) => {
  const headers = { ...cors(req.headers.get("origin")), "Content-Type": "application/json" };
  const reply = (status: number, body: Record<string, unknown>) => new Response(JSON.stringify(body), { status, headers });
  if (req.method === "OPTIONS") return new Response("ok", { headers });
  if (req.method !== "POST") return reply(405, { error: "method" });

  const raw = await req.json().catch(() => null);

  // Coming back from a cancelled payment page: give the held time back. Only
  // a server-issued capability authorizes releasing this specific booking.
  const release = Release.safeParse(raw);
  if (release.success) {
    const releaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!releaseKey || !await verifyBookingRelease(release.data.release, release.data.releaseToken, releaseKey)) {
      return reply(403, { error: "forbidden" });
    }
    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
    const { data: held } = await admin.from("session_bookings")
      .select("id, stripe_session_id").eq("id", release.data.release).eq("status", "awaiting_payment").is("paid_at", null).maybeSingle();
    if (held) {
      // Close the payment page first, so the released time cannot be paid for afterwards.
      let closed = !held.stripe_session_id;
      if (held.stripe_session_id && stripeKey) {
        try {
          const stripe = new Stripe(stripeKey, { apiVersion: "2025-08-27.basil" });
          await stripe.checkout.sessions.expire(held.stripe_session_id);
          closed = true;
        } catch { /* already paid or closed: the hold simply runs out */ }
      }
      if (closed) {
        await admin.from("session_bookings").update({ status: "cancelled" }).eq("id", held.id).eq("status", "awaiting_payment").is("paid_at", null);
      }
    }
    return reply(200, { released: true });
  }

  const parsed = Body.safeParse(raw);
  if (!parsed.success) return reply(400, { error: "invalid", fields: parsed.error.flatten().fieldErrors });
  const input = parsed.data;
  const offer = BOOKING_OFFERS[input.offer];

  const url = Deno.env.get("SUPABASE_URL")!;
  const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
  if (!stripeKey) return reply(500, { error: "unavailable" });
  const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });

  // A signed-in client's booking is linked to the account; guests have none.
  let userId: string | null = null;
  const token = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  if (token) {
    try {
      const anon = createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, { auth: { persistSession: false } });
      const { data } = await anon.auth.getClaims(token);
      if (data?.claims?.role === "authenticated" && typeof data.claims.sub === "string") userId = data.claims.sub;
    } catch { /* treated as a guest */ }
  }

  const stripe = new Stripe(stripeKey, { apiVersion: "2025-08-27.basil" });

  // Expired holds are released only when their exact date and time is requested.
  // A caller can never cancel unrelated bookings through a global cleanup pass.
  const holdCutoff = new Date(Date.now() - HOLD_MINUTES * 60_000).toISOString();
  const { data: expiredHolds, error: expiredError } = await admin.from("session_bookings")
    .select("id, stripe_session_id")
    .eq("session_date", input.date)
    .eq("session_time", input.time)
    .eq("status", "awaiting_payment")
    .is("paid_at", null)
    .lt("created_at", holdCutoff);
  if (expiredError) return reply(500, { error: "unavailable" });

  for (const hold of expiredHolds ?? []) {
    let closed = !hold.stripe_session_id;
    if (hold.stripe_session_id) {
      try {
        const checkout = await stripe.checkout.sessions.retrieve(hold.stripe_session_id);
        // A completed payment may still be waiting for its webhook; keep its hold.
        if (checkout.status === "complete" || checkout.payment_status === "paid") continue;
        if (checkout.status === "open") await stripe.checkout.sessions.expire(hold.stripe_session_id);
        closed = true;
      } catch { /* An unreadable payment page leaves the hold untouched. */ }
    }
    if (closed) {
      await admin.from("session_bookings").update({ status: "cancelled" })
        .eq("id", hold.id)
        .eq("session_date", input.date)
        .eq("session_time", input.time)
        .eq("status", "awaiting_payment")
        .is("paid_at", null)
        .lt("created_at", holdCutoff);
    }
  }

  // Never query private booking activity by a guest-supplied email address.
  if (userId) {
    const { count, error } = await admin.from("session_bookings")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .in("status", ["awaiting_payment", "pending", "confirmed"])
      .gte("session_date", new Date().toISOString().slice(0, 10));
    if (error) return reply(500, { error: "unavailable" });
    let openCount = count ?? 0;
    // Read only this verified account's old holds. Never cancel another slot.
    // Only Stripe-expired, unpaid checkouts (or holds without a checkout) stop counting.
    for (let offset = 0; openCount >= MAX_OPEN_PER_ACCOUNT; offset += 100) {
      const { data: oldHolds, error: oldError } = await admin.from("session_bookings")
        .select("id, stripe_session_id")
        .eq("user_id", userId).eq("status", "awaiting_payment").is("paid_at", null)
        .gte("session_date", new Date().toISOString().slice(0, 10))
        .lt("created_at", holdCutoff).order("id").range(offset, offset + 99);
      if (oldError) return reply(500, { error: "unavailable" });
      if (!oldHolds?.length) break;
      for (const hold of oldHolds) {
        if (!hold.stripe_session_id) { openCount--; continue; }
        try {
          const checkout = await stripe.checkout.sessions.retrieve(hold.stripe_session_id);
          if (checkout.status === "expired" && checkout.payment_status === "unpaid") openCount--;
        } catch { /* Unverified payment state still counts toward the allowance. */ }
      }
    }
    if (openCount >= MAX_OPEN_PER_ACCOUNT) return reply(409, { error: "too_many" });
  }

  const { data: booking, error: insertError } = await admin.from("session_bookings").insert({
    user_id: userId,
    guest_name: input.name,
    guest_email: input.email,
    guest_phone: input.phone,
    session_type: offer.sessionType,
    offer_key: input.offer,
    session_date: input.date,
    session_time: input.time,
    notes: input.notes || null,
    language: input.language,
    status: "awaiting_payment",
  }).select("id").single();
  if (insertError || !booking) {
    if (insertError?.code === "23505") return reply(409, { error: "slot_taken" });
    if (insertError?.code === "22023") return reply(400, { error: "slot_invalid" });
    console.error("[CREATE-BOOKING] insert failed", insertError?.code || "unknown");
    return reply(500, { error: "unavailable" });
  }

  try {
    const origin = resolveAllowedOrigin(req.headers.get("origin")) ?? DEFAULT_ORIGIN;
    const base = `${origin}/${input.language}`;
    const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = [{ price: offer.priceId, quantity: 1 }];
    const fee = await buildProcessingFeeLine(stripe, [{ priceId: offer.priceId, quantity: 1 }]);
    if (fee) lineItems.push(fee);
    // The submitted email only prefills the payment page; an existing Stripe
    // customer is never looked up or attached from request data.
    const releaseToken = await signBookingRelease(booking.id, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const session = await stripe.checkout.sessions.create({
      customer_email: input.email,
      line_items: lineItems,
      mode: "payment",
      payment_method_options: CARD_VERIFICATION,
      expires_at: Math.floor(Date.now() / 1000) + CHECKOUT_MINUTES * 60,
      payment_intent_data: {
        receipt_email: ADMIN_EMAIL,
        metadata: { customer_email: input.email, customer_phone: input.phone, customer_name: input.name, booking_id: booking.id },
      },
      success_url: `${base}/payment-success?session_id={CHECKOUT_SESSION_ID}&email=${encodeURIComponent(input.email)}&booked=${input.date}T${input.time}`,
      cancel_url: `${base}/book?offer=${encodeURIComponent(input.offer)}&date=${input.date}&cancelled=${booking.id}&releaseToken=${releaseToken}`,
      billing_address_collection: "required",
      metadata: {
        items: JSON.stringify([{ name: `${offer.name} — ${input.date} ${input.time}`.slice(0, 80), priceId: offer.priceId, qty: 1 }]),
        service_location: "munich",
        customer_phone: input.phone,
        customer_name: input.name,
        booking_id: booking.id,
      },
    }, { idempotencyKey: `booking_${booking.id}` });
    await admin.from("session_bookings").update({ stripe_session_id: session.id }).eq("id", booking.id);
    console.log("[CREATE-BOOKING] payment page opened", JSON.stringify({ booking: booking.id, offer: input.offer }));
    return reply(200, { url: session.url, bookingId: booking.id });
  } catch (e) {
    // No payment page: give the time back straight away.
    await admin.from("session_bookings").update({ status: "cancelled" }).eq("id", booking.id);
    console.error("[CREATE-BOOKING] payment page failed", e instanceof Error ? e.name : "unknown");
    return reply(502, { error: "payment_unavailable" });
  }
});
