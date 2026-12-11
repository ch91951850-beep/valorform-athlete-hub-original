/// <reference types="node" />
import { describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { webcrypto } from "node:crypto";
import { transpileModule, ModuleKind, ScriptTarget } from "typescript";
import { DEFAULT_ORIGIN, resolveAllowedOrigin } from "../../supabase/functions/_shared/allowed-origin";

// Execute the actual handler with Stripe mocked: tests never create real payments.
function checkoutHarness(file: string) {
  const sessions: { params: Record<string, unknown>; key: string }[] = [];
  const lookup = vi.fn(() => { throw new Error("Private customer lookup is forbidden"); });
  class Stripe {
    customers = { list: lookup };
    prices = { retrieve: async (id: string) => ({ unit_amount: 1000, currency: "eur", type: id.includes("sub") ? "recurring" : "one_time" }) };
    checkout = { sessions: { create: async (params: Record<string, unknown>, options: { idempotencyKey: string }) => {
      sessions.push({ params, key: options.idempotencyKey });
      return { id: "cs_test", url: "https://checkout.stripe.com/test" };
    } } };
  }
  const source = readFileSync(file, "utf8").replace(/^import .*;\s*$/gm, "");
  const js = transpileModule(source, { compilerOptions: { module: ModuleKind.None, target: ScriptTarget.ES2022 } }).outputText;
  let handler!: (req: Request) => Promise<Response>;
  new Function("serve", "Stripe", "Deno", "findComingSoonItems", "findDisallowedPriceIds", "logSecurityEvent", "crypto", "console", "resolveAllowedOrigin", "DEFAULT_ORIGIN", js)(
    (fn: typeof handler) => { handler = fn; }, Stripe,
    { env: { get: () => "test-only-not-a-key" } }, () => [], () => [], async () => {}, webcrypto,
    { log: () => {} }, resolveAllowedOrigin, DEFAULT_ORIGIN,
  );
  const request = async (email?: string) => {
    const response = await handler(new Request("https://example.com/checkout", {
      method: "POST", headers: { "Content-Type": "application/json", Origin: "https://valorform.com" },
      body: JSON.stringify({
        items: [{ priceId: "price_test", mode: "payment" }, { priceId: "price_test_sub", mode: "subscription", monthsCount: 3 }],
        customerEmail: email, clientIdempotencyKey: "shared-client-retry-key",
      }),
    }));
    const body = await response.json();
    expect(response.status).toBe(200);
    expect(body.urls).toHaveLength(2);
  };
  // Raw call for rule tests: caller picks the items and the Origin header.
  const send = (items: unknown[], origin = "https://valorform.com") =>
    handler(new Request("https://example.com/checkout", {
      method: "POST", headers: { "Content-Type": "application/json", Origin: origin },
      body: JSON.stringify({ items, clientIdempotencyKey: "rule-test-key" }),
    }));
  return { request, send, sessions, lookup };
}

for (const file of ["supabase/functions/create-payment/index.ts", "android/supabase/functions/create-payment/index.ts"]) {
  describe(file, () => {
    it("never looks up or attaches another customer's account in either checkout mode", async () => {
      const { request, sessions, lookup } = checkoutHarness(file);
      await request("existing.customer@example.com");
      expect(lookup).not.toHaveBeenCalled();
      expect(sessions.map(s => s.params.mode)).toEqual(["payment", "subscription"]);
      for (const session of sessions) {
        expect(session.params).not.toHaveProperty("customer");
        expect(session.params.customer_email).toBe("existing.customer@example.com");
      }
    });

    it("isolates retry keys by email while preserving retries for the same cart", async () => {
      const { request, sessions } = checkoutHarness(file);
      await request("first@example.com");
      await request("second@example.com");
      await request("first@example.com");
      expect(sessions[0].key).not.toBe(sessions[2].key);
      expect(sessions[1].key).not.toBe(sessions[3].key);
      expect(sessions[0].key).toBe(sessions[4].key);
      expect(sessions[1].key).toBe(sessions[5].key);
    });

    it("preserves guest checkout without a supplied email", async () => {
      const { request, sessions, lookup } = checkoutHarness(file);
      await request();
      expect(lookup).not.toHaveBeenCalled();
      for (const session of sessions) expect(session.params).not.toHaveProperty("customer");
    });
  });
}
describe.each([
  "supabase/functions/create-payment/index.ts",
  "android/supabase/functions/create-payment/index.ts",
])("%s checkout limits", (file) => {
  it("rejects quantities above 10 for one-time items instead of clamping them", async () => {
    const h = checkoutHarness(file);
    const res = await h.send([{ priceId: "price_test", mode: "payment", quantity: 11 }]);
    expect(res.status).toBe(400);
    expect(h.sessions).toHaveLength(0);
  });

  it("rejects fractional, zero and non-numeric quantities", async () => {
    for (const quantity of [0, -1, 1.5, "3", 1e9]) {
      const h = checkoutHarness(file);
      const res = await h.send([{ priceId: "price_test", mode: "payment", quantity }]);
      expect(res.status).toBe(400);
      expect(h.sessions).toHaveLength(0);
    }
  });

  it("allows up to 10 of a one-time item", async () => {
    const h = checkoutHarness(file);
    const res = await h.send([{ priceId: "price_test", mode: "payment", quantity: 10 }]);
    expect(res.status).toBe(200);
    expect((h.sessions[0].params.line_items as { quantity: number }[])[0].quantity).toBe(10);
  });

  it("only ever sells a plan once per checkout", async () => {
    const h = checkoutHarness(file);
    const res = await h.send([{ priceId: "price_test_sub", mode: "subscription", monthsCount: 3, quantity: 2 }]);
    expect(res.status).toBe(400);
    expect(h.sessions).toHaveLength(0);
  });

  it("applies the limit of 10 to the total of a price split over several lines", async () => {
    const h = checkoutHarness(file);
    const res = await h.send([
      { priceId: "price_test", mode: "payment", quantity: 6 },
      { priceId: "price_test", mode: "payment", quantity: 5 },
    ]);
    expect(res.status).toBe(400);
    expect(h.sessions).toHaveLength(0);
  });

  it("charges one line per price when the same price is sent twice within the limit", async () => {
    const h = checkoutHarness(file);
    const res = await h.send([
      { priceId: "price_test", mode: "payment", quantity: 4 },
      { priceId: "price_test", mode: "payment", quantity: 3 },
    ]);
    expect(res.status).toBe(200);
    const lines = (h.sessions[0].params.line_items as { price?: string; quantity: number }[]).filter(l => l.price);
    expect(lines).toEqual([{ price: "price_test", quantity: 7 }]);
  });

  it("refuses the same plan sent on two lines", async () => {
    const h = checkoutHarness(file);
    const res = await h.send([
      { priceId: "price_test_sub", mode: "subscription", monthsCount: 3 },
      { priceId: "price_test_sub", mode: "subscription", monthsCount: 3 },
    ]);
    expect(res.status).toBe(400);
    expect(h.sessions).toHaveLength(0);
  });

  it("refuses a plan presented as a one-time item to get more than one", async () => {
    const h = checkoutHarness(file);
    const res = await h.send([{ priceId: "price_test_sub", mode: "payment", quantity: 5 }]);
    expect(res.status).toBe(400);
    expect(h.sessions).toHaveLength(0);
  });

  it("refuses more one-time lines than the purchase record holds", async () => {
    const h = checkoutHarness(file);
    const res = await h.send(Array.from({ length: 11 }, (_, n) => ({ priceId: `price_test_${n}`, mode: "payment" })));
    expect(res.status).toBe(400);
    expect(h.sessions).toHaveLength(0);
  });

  it("returns customers to valorform.com when the Origin is a look-alike", async () => {
    for (const origin of ["https://evil.com/.lovable.app", "https://evil.lovable.app", "https://x.lovableproject.com"]) {
      const h = checkoutHarness(file);
      const res = await h.send([{ priceId: "price_test", mode: "payment" }], origin);
      expect(res.status).toBe(200);
      expect(String(h.sessions[0].params.success_url)).toMatch(/^https:\/\/valorform\.com\/payment-success/);
      expect(String(h.sessions[0].params.cancel_url)).toMatch(/^https:\/\/valorform\.com\//);
    }
  });
});
