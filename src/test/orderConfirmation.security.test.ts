/// <reference types="node" />
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { transpileModule, ModuleKind, ScriptTarget } from "typescript";
import { z } from "zod";

interface Sent { to: string[]; subject: string; html: string }
interface Options {
  user?: { id: string; email: string } | null;
  owner?: string | null;
  missing?: boolean;
  paid?: boolean;
  duplicate?: boolean;
}

/** Runs the thank-you-page email function against stubbed auth, database, Stripe and mail. */
function harness(file: string, options: Options = {}) {
  const sent: Sent[] = [];
  const writes: string[] = [];
  const lookups: string[] = [];
  const user = options.user === undefined ? { id: "buyer", email: "buyer@example.com" } : options.user;
  const client = {
    auth: { getUser: async () => ({ data: { user }, error: user ? null : new Error("no user") }) },
    from: (table: string) => {
      const query = {
        select: () => query, eq: () => query,
        maybeSingle: async () => ({ error: null, data: options.missing ? null
          : { user_id: options.owner === undefined ? "buyer" : options.owner, user_email: "buyer@example.com" } }),
        insert: async () => { writes.push(table); return { error: options.duplicate ? { code: "23505" } : null }; },
      };
      return query;
    },
  };
  class Stripe {
    checkout = { sessions: {
      retrieve: async (id: string) => { lookups.push(id); return {
        payment_status: options.paid === false ? "unpaid" : "paid", currency: "eur", amount_total: 34900, created: 1797000000,
        customer_details: { email: "Paid@Example.com", name: "Pat <b>Buyer</b>" },
      }; },
      listLineItems: async () => ({ data: [{ description: "Performance Diagnostic", quantity: 1, amount_total: 34900 }] }),
    } };
  }
  class Resend { emails = { send: async (mail: Sent) => { sent.push(mail); return {}; } }; }
  const texts = { subject: "Order confirmation", heading: "", subheading: "", hi: (n: string) => `Hi ${n}`, intro: "", orderDate: "",
    cols: { item: "", qty: "", price: "", total: "" }, nextTitle: "", nextBody: "", contact: "", rights: "" };
  let handler!: (req: Request) => Promise<Response>;
  const source = readFileSync(file, "utf8").replace(/^import .*;\s*$/gm, "");
  const js = transpileModule(source, { compilerOptions: { module: ModuleKind.None, target: ScriptTarget.ES2022 } }).outputText;
  new Function("serve", "createClient", "Stripe", "Resend", "Deno", "z", "orderConfirmation", "normalizeLang", "dateLocale",
    "resolveAllowedOrigin", "DEFAULT_ORIGIN", "console", js)(
    (fn: typeof handler) => { handler = fn; }, () => client, Stripe, Resend, { env: { get: () => "test-only" } }, z,
    { en: texts }, () => "en", () => "en-GB", () => null, "https://valorform.com", { log: () => {}, error: () => {} },
  );
  return { sent, writes, lookups, send: (body: unknown) => handler(new Request("https://example.com/endpoint", {
    method: "POST", headers: { Authorization: "Bearer test", "Content-Type": "application/json" }, body: JSON.stringify(body),
  })) };
}

const forgedCart = { sessionId: "cs_paid", items: [{ name: "Free everything", price: "€0", quantity: 99 }], total: "€0", customerEmail: "victim@example.com" };

for (const prefix of ["supabase/functions", "android/supabase/functions"]) {
  const file = `${prefix}/send-order-confirmation/index.ts`;
  describe(`${prefix} thank-you-page order email`, () => {
    it("emails the items, amounts and recipient of the paid order", async () => {
      const h = harness(file);
      const body = await (await h.send({ sessionId: "cs_paid", language: "en" })).json();
      expect(body.order).toEqual({ items: [{ name: "Performance Diagnostic", quantity: 1, price: "€349.00" }], total: "€349.00", email: "paid@example.com" });
      expect(h.sent.map((m) => m.to)).toEqual([["paid@example.com"], ["admin@valorform.com"]]);
      expect(h.sent[0].html).toContain("Performance Diagnostic");
      expect(h.sent[0].html).toContain("€349.00");
      expect(h.sent[0].html).not.toContain("<b>Buyer</b>");
    });
    it("refuses a request that carries browser-cart items, totals or a recipient", async () => {
      const h = harness(file);
      expect((await h.send(forgedCart)).status).toBe(400);
      expect([h.sent, h.writes, h.lookups]).toEqual([[], [], []]);
    });
    it.each([
      ["a visitor who is not signed in", { user: null }, 401],
      ["someone else's order", { owner: "someone-else" }, 403],
      ["an unknown order", { missing: true }, 403],
    ] as const)("refuses %s before any payment lookup, write or email", async (_label, options, status) => {
      const h = harness(file, options);
      expect((await h.send({ sessionId: "cs_paid" })).status).toBe(status);
      expect([h.sent, h.writes, h.lookups]).toEqual([[], [], []]);
    });
    it("sends nothing for an order that is not paid", async () => {
      const h = harness(file, { paid: false });
      expect(await (await h.send({ sessionId: "cs_paid" })).json()).toMatchObject({ success: false, reason: "not_paid" });
      expect([h.sent, h.writes]).toEqual([[], []]);
    });
    it("sends one confirmation per order, and still returns the paid order", async () => {
      const h = harness(file, { duplicate: true });
      const body = await (await h.send({ sessionId: "cs_paid" })).json();
      expect(body).toMatchObject({ success: true, duplicate: true, order: { total: "€349.00" } });
      expect(h.sent).toEqual([]);
    });
  });
}

describe("thank-you page", () => {
  it("sends only the checkout id and language, never cart contents", () => {
    for (const file of ["src/pages/PaymentSuccess.tsx", "android/src/pages/PaymentSuccess.tsx"]) {
      const page = readFileSync(file, "utf8");
      expect(page).toContain('body: { sessionId, language: i18n.language }');
      expect(page).not.toMatch(/customerEmail|items\.map|item\.duration/);
    }
  });
});
