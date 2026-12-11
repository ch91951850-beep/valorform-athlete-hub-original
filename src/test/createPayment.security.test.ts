/// <reference types="node" />
import { describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { webcrypto } from "node:crypto";
import { transpileModule, ModuleKind, ScriptTarget } from "typescript";

// Execute the actual handler with Stripe mocked: tests never create real payments.
function checkoutHarness(file: string) {
  const sessions: { params: Record<string, unknown>; key: string }[] = [];
  const lookup = vi.fn(() => { throw new Error("Private customer lookup is forbidden"); });
  class Stripe {
    customers = { list: lookup };
    prices = { retrieve: async () => ({ unit_amount: 1000, currency: "eur" }) };
    checkout = { sessions: { create: async (params: Record<string, unknown>, options: { idempotencyKey: string }) => {
      sessions.push({ params, key: options.idempotencyKey });
      return { id: "cs_test", url: "https://checkout.stripe.com/test" };
    } } };
  }
  const source = readFileSync(file, "utf8").replace(/^import .*;\s*$/gm, "");
  const js = transpileModule(source, { compilerOptions: { module: ModuleKind.None, target: ScriptTarget.ES2022 } }).outputText;
  let handler!: (req: Request) => Promise<Response>;
  new Function("serve", "Stripe", "Deno", "findComingSoonItems", "findDisallowedPriceIds", "logSecurityEvent", "crypto", "console", js)(
    (fn: typeof handler) => { handler = fn; }, Stripe,
    { env: { get: () => "test-only-not-a-key" } }, () => [], () => [], async () => {}, webcrypto,
    { log: () => {} },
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
  return { request, sessions, lookup };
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