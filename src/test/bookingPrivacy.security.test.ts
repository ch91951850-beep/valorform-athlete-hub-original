import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { transpileModule, ModuleKind, ScriptTarget } from "typescript";
import { z } from "zod";
import { signBookingRelease, verifyBookingRelease } from "../../supabase/functions/_shared/booking-release";
import { DEFAULT_ORIGIN, resolveAllowedOrigin } from "../../supabase/functions/_shared/allowed-origin";

const id = "11111111-1111-4111-8111-111111111111";
const secret = "test-only-private-key";

function harness(prefix: string, kind: "create-booking" | "newsletter-manage", options: {
  user?: string;
  inactive?: boolean;
  race?: boolean;
  oldAccountHolds?: { id: string; stripe_session_id: string | null }[];
  checkoutStatus?: string;
  paymentStatus?: string;
  checkoutUnreadable?: boolean;
  expiredHolds?: { id: string; stripe_session_id: string | null }[];
} = {}) {
  const filters: [string, unknown][] = [];
  const writes: Record<string, unknown>[] = [];
  const sessions: Record<string, unknown>[] = [];
  let expired = 0;
  const client = {
    auth: { getClaims: async () => ({ data: { claims: options.user ? { role: "authenticated", sub: options.user } : {} } }) },
    from: () => {
      let count = false;
      let accountPage = false;
      let pageOffset = 0;
      let patch: Record<string, unknown> | undefined;
      const query = {
        select: (_: string, opts?: { count: string }) => { count = !!opts; return query; },
        eq: (key: string, value: unknown) => { filters.push([key, value]); return query; },
        is: (key: string, value: unknown) => { filters.push([key, value]); return query; },
        in: () => query, gte: () => query, lt: () => query,
        order: () => query,
        range: (offset: number) => { accountPage = true; pageOffset = offset; return query; },
        update: (value: Record<string, unknown>) => { patch = value; writes.push(value); return query; },
        insert: (value: Record<string, unknown>) => { writes.push(value); return query; },
        single: async () => ({ data: { id }, error: null }),
        maybeSingle: async () => ({ data: options.race && patch ? null : kind === "newsletter-manage"
          ? { id, email: "subscriber@example.com", topics: ["nutrition"], is_confirmed: false, unsubscribed_at: options.inactive ? "2026-12-01" : null }
          : { id, stripe_session_id: "cs_test" }, error: null }),
        then: (resolve: (v: unknown) => void) => resolve({ data: accountPage ? (pageOffset === 0 ? options.oldAccountHolds ?? [] : []) : options.expiredHolds ?? [], count: count ? 3 : null, error: null }),
      };
      return query;
    },
  };
  class Stripe {
    checkout = { sessions: {
      retrieve: async () => {
        if (options.checkoutUnreadable) throw new Error("unavailable");
        return { status: options.checkoutStatus ?? "expired", payment_status: options.paymentStatus ?? "unpaid" };
      },
      expire: async () => { expired++; },
      create: async (value: Record<string, unknown>) => { sessions.push(value); return { id: "cs_test", url: "https://checkout.stripe.com/test" }; },
    } };
  }
  let handler!: (req: Request) => Promise<Response>;
  const source = readFileSync(`${prefix}/${kind}/index.ts`, "utf8").replace(/^import .*;\s*$/gm, "");
  const js = transpileModule(source, { compilerOptions: { module: ModuleKind.None, target: ScriptTarget.ES2022 } }).outputText;
  new Function("Deno", "createClient", "Stripe", "z", "DEFAULT_ORIGIN", "resolveAllowedOrigin", "BOOKING_OFFERS", "HOLD_MINUTES", "CHECKOUT_MINUTES", "buildProcessingFeeLine", "CARD_VERIFICATION", "signBookingRelease", "verifyBookingRelease", "console", js)(
    { serve: (fn: typeof handler) => { handler = fn; }, env: { get: () => secret } }, () => client, Stripe, z,
    DEFAULT_ORIGIN, resolveAllowedOrigin, { solo: { priceId: "price_test", sessionType: "football_training", name: "Solo" } }, 35, 31,
    async () => null, {}, signBookingRelease, verifyBookingRelease, { log: () => {}, error: () => {} },
  );
  return {
    filters,
    writes,
    sessions,
    get expired() { return expired; },
    get: (token: string) => handler(new Request(`https://example.com/test?token=${token}`)),
    send: (body: unknown) => handler(new Request("https://example.com/test", {
      method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer test" }, body: JSON.stringify(body),
    })),
  };
}

for (const prefix of ["supabase/functions", "android/supabase/functions"]) {
  describe(`${prefix} booking privacy`, () => {
    it("rejects UUID-only cancellation before reads or writes", async () => {
      const h = harness(prefix, "create-booking");
      expect((await h.send({ release: id })).status).toBe(400);
      expect(h.filters).toEqual([]);
      expect(h.writes).toEqual([]);
      expect(h.expired).toBe(0);
    });
    it("rejects forged release signatures before reads or writes", async () => {
      const h = harness(prefix, "create-booking");
      expect((await h.send({ release: id, releaseToken: "0".repeat(64) })).status).toBe(403);
      expect(h.filters).toEqual([]);
      expect(h.writes).toEqual([]);
    });
    it("allows the issued capability only for its specific booking", async () => {
      const token = await signBookingRelease(id, secret);
      expect(await verifyBookingRelease("22222222-2222-4222-8222-222222222222", token, secret)).toBe(false);
      const h = harness(prefix, "create-booking");
      expect((await h.send({ release: id, releaseToken: token })).status).toBe(200);
      expect(h.expired).toBe(1);
      expect(h.writes).toEqual([{ status: "cancelled" }]);
    });
    const booking = { offer: "solo", date: "2027-03-01", time: "10:00", name: "Test Guest", email: "other@example.com", phone: "+49123456789", language: "en" };
    it("does not query a guest email's private booking count", async () => {
      const h = harness(prefix, "create-booking");
      expect((await h.send(booking)).status).toBe(200);
      expect(h.filters.some(([key]) => key === "guest_email" || key === "user_id")).toBe(false);
      expect(h.sessions[0].cancel_url).toContain("releaseToken=");
    });
    it("counts only the verified account, not a submitted email", async () => {
      const h = harness(prefix, "create-booking", { user: "verified-user" });
      expect((await h.send(booking)).status).toBe(409);
      expect(h.filters).toContainEqual(["user_id", "verified-user"]);
      expect(h.filters.some(([key]) => key === "guest_email")).toBe(false);
    });
    it("does not count an expired unpaid hold on another slot or cancel it", async () => {
      const h = harness(prefix, "create-booking", { user: "verified-user", oldAccountHolds: [{ id, stripe_session_id: "cs_old" }] });
      expect((await h.send(booking)).status).toBe(200);
      expect(h.writes.some(write => write.status === "cancelled")).toBe(false);
      expect(h.expired).toBe(0);
    });
    it.each([
      { checkoutStatus: "open" },
      { checkoutStatus: "complete" },
      { paymentStatus: "paid" },
      { checkoutUnreadable: true },
    ])("keeps active, completed, paid or unreadable checkouts in the allowance: %j", async options => {
      const h = harness(prefix, "create-booking", { user: "verified-user", oldAccountHolds: [{ id, stripe_session_id: "cs_old" }], ...options });
      expect((await h.send(booking)).status).toBe(409);
      expect(h.writes).toEqual([]);
    });
    it("releases expired holds only for the exact requested slot", async () => {
      const h = harness(prefix, "create-booking", { expiredHolds: [{ id, stripe_session_id: null }] });
      expect((await h.send(booking)).status).toBe(200);
      expect(h.filters).toContainEqual(["session_date", booking.date]);
      expect(h.filters).toContainEqual(["session_time", booking.time]);
      expect(h.filters).toContainEqual(["paid_at", null]);
      expect(h.writes[0]).toEqual({ status: "cancelled" });
    });
    it("does not cancel any hold when the requested slot has none", async () => {
      const h = harness(prefix, "create-booking");
      expect((await h.send(booking)).status).toBe(200);
      expect(h.writes.some((write) => write.status === "cancelled")).toBe(false);
    });
  });
  describe(`${prefix} newsletter withdrawal`, () => {
    it("withdrawn management links reveal no personal details", async () => {
      const h = harness(prefix, "newsletter-manage", { inactive: true });
      const response = await h.get(id);
      expect(response.status).toBe(409);
      expect(await response.json()).toEqual({ error: "subscription_inactive" });
    });
    it.each([{ topics: ["nutrition"] }, { confirm: true }])("old links cannot restart messages: %j", async (body) => {
      const h = harness(prefix, "newsletter-manage", { inactive: true });
      expect((await h.send({ token: id, ...body })).status).toBe(409);
      expect(h.writes).toEqual([]);
    });
    it("active subscribers can change topics without clearing consent withdrawal", async () => {
      const h = harness(prefix, "newsletter-manage");
      expect((await h.send({ token: id, topics: ["nutrition"] })).status).toBe(200);
      expect(h.writes).toEqual([{ topics: ["nutrition"] }]);
      expect(h.filters).toContainEqual(["unsubscribed_at", null]);
    });
    it.each([{ topics: ["nutrition"] }, { confirm: true }])("withdrawal racing an update stays respected: %j", async (body) => {
      const h = harness(prefix, "newsletter-manage", { race: true });
      expect((await h.send({ token: id, ...body })).status).toBe(409);
      expect(h.filters).toContainEqual(["unsubscribed_at", null]);
    });
    it("unsubscribe remains repeatable", async () => {
      const h = harness(prefix, "newsletter-manage", { inactive: true });
      expect((await h.send({ token: id, unsubscribe: true })).status).toBe(200);
      expect(h.writes[0].unsubscribed_at).toBeTruthy();
    });
  });
}