/// <reference types="node" />
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { transpileModule, ModuleKind, ScriptTarget } from "typescript";
import { z } from "zod";
import { INTENDED_PRICE_AMOUNTS_EUR } from "../../supabase/functions/_shared/intended-prices";

interface EmailPayload {
  templateName: string;
  recipientEmail: string;
  templateData: { disabled: { method: string; detail: string }[] };
}

function harness(file: string, options: { user?: { id: string; email: string } | null; owner?: string | null; service?: boolean; paid?: boolean; matching?: boolean; admin?: boolean; missing?: boolean } = {}) {
  const sent: EmailPayload[] = [];
  const writes: string[] = [];
  const lookups: string[] = [];
  const user = options.user === undefined ? { id: "buyer", email: "buyer@example.com" } : options.user;
  const client = {
    auth: { getUser: async () => ({ data: { user }, error: null }) },
    functions: { invoke: async (_: string, { body }: { body: EmailPayload }) => { sent.push(body); return { error: null }; } },
    from: (table: string) => {
      const query = {
        select: () => query, eq: () => query,
        maybeSingle: async () => ({ error: null, data: table === "user_roles"
          ? options.admin === false ? null : { role: "admin" }
          : options.missing ? null : { display_id: "order", user_id: options.owner === undefined ? "buyer" : options.owner, user_email: "buyer@example.com" } }),
        insert: async () => { writes.push(table); return { error: null }; },
      }; return query;
    },
  };
  class Stripe {
    prices = { retrieve: async (id: string) => { lookups.push(id); return { unit_amount: options.matching ? INTENDED_PRICE_AMOUNTS_EUR[id].amount : 1, currency: "eur" }; } };
    checkout = { sessions: { retrieve: async (id: string) => { lookups.push(id); return {
      payment_status: options.paid === false ? "unpaid" : "paid", status: "complete", metadata: {}, mode: "payment", currency: "eur", amount_total: 100,
      customer_details: { email: "buyer@example.com" }, line_items: { data: [] },
    }; } } };
  }
  let handler!: (req: Request) => Promise<Response>;
  const source = readFileSync(file, "utf8").replace(/^import .*;\s*$/gm, "");
  const js = transpileModule(source, { compilerOptions: { module: ModuleKind.None, target: ScriptTarget.ES2022 } }).outputText;
  new Function("serve", "createClient", "Stripe", "Deno", "z", "isServiceRoleRequest", "INTENDED_PRICE_AMOUNTS_EUR", "fetch", "console", js)(
    (fn: typeof handler) => { handler = fn; }, () => client, Stripe, { env: { get: () => "test-only" } }, z,
    async () => !!options.service, INTENDED_PRICE_AMOUNTS_EUR,
    async (_: string, init: { body: string }) => { sent.push(JSON.parse(init.body)); return new Response("{}", { status: 200 }); },
    { log: () => {}, error: () => {} },
  );
  return { sent, writes, lookups, send: (body: unknown) => handler(new Request("https://example.com/endpoint", {
    method: "POST", headers: { Authorization: "Bearer test", "Content-Type": "application/json" }, body: JSON.stringify(body),
  })) };
}
for (const prefix of ["supabase/functions", "android/supabase/functions"]) {
  describe(`${prefix} receipt authorization`, () => {
    it("rejects anonymous callers before Stripe, writes or emails", async () => {
      const h = harness(`${prefix}/notify-admin-of-purchase/index.ts`, { user: null });
      expect((await h.send({ sessionId: "cs_paid" })).status).toBe(401);
      expect([h.sent, h.writes, h.lookups]).toEqual([[], [], []]);
    });
    it("rejects another owner even when their email matches", async () => {
      const h = harness(`${prefix}/notify-admin-of-purchase/index.ts`, { owner: "someone-else" });
      expect((await h.send({ sessionId: "cs_paid" })).status).toBe(403);
      expect([h.sent, h.writes, h.lookups]).toEqual([[], [], []]);
    });
    it("does not consume the email claim for unpaid complete sessions", async () => {
      const h = harness(`${prefix}/notify-admin-of-purchase/index.ts`, { paid: false });
      expect(await (await h.send({ sessionId: "cs_paid" })).json()).toMatchObject({ reason: "not_paid" });
      expect([h.sent, h.writes]).toEqual([[], []]);
    });
    it.each([{ owner: "buyer" }, { owner: null }, { service: true, user: null }])("allows verified owners and trusted backend calls: %j", async (options) => {
      const h = harness(`${prefix}/notify-admin-of-purchase/index.ts`, options);
      expect((await h.send({ sessionId: "cs_paid" })).status).toBe(200);
      expect(h.sent.map(s => s.templateName)).toEqual(["purchase-receipt-admin", "purchase-receipt-client"]);
      expect(h.sent[1].recipientEmail).toBe("buyer@example.com");
    });
    it("refuses unknown purchases without email side effects", async () => {
      const h = harness(`${prefix}/notify-admin-of-purchase/index.ts`, { missing: true });
      expect((await h.send({ sessionId: "cs_unknown" })).status).toBe(403);
      expect([h.sent, h.writes, h.lookups]).toEqual([[], [], []]);
    });
  });
  describe(`${prefix} price alert input`, () => {
    const priceId = Object.keys(INTENDED_PRICE_AMOUNTS_EUR)[0];
    it("rejects caller-controlled recipients and mismatch text", async () => {
      const h = harness(`${prefix}/price-audit-alert/index.ts`);
      expect((await h.send({ priceIds: [priceId], adminEmail: "victim@example.com", mismatches: [{ label: "forged" }] })).status).toBe(400);
      expect([h.sent, h.writes, h.lookups]).toEqual([[], [], []]);
    });
    it("rejects unconfigured prices", async () => {
      const h = harness(`${prefix}/price-audit-alert/index.ts`);
      expect((await h.send({ priceIds: ["price_unknown"] })).status).toBe(400);
      expect(h.sent).toEqual([]);
    });
    it("uses configured labels, verified amounts and the fixed operator recipient", async () => {
      const h = harness(`${prefix}/price-audit-alert/index.ts`);
      expect((await h.send({ priceIds: [priceId, priceId] })).status).toBe(200);
      expect(h.lookups).toEqual([priceId]);
      expect(h.sent[0].recipientEmail).toBe("failed@valorform.com");
      expect(h.sent[0].templateData.disabled[0].method).toBe(INTENDED_PRICE_AMOUNTS_EUR[priceId].label);
      expect(h.sent[0].templateData.disabled[0].detail).toContain("live 0.01 EUR");
    });
    it("does not send alerts for matching prices", async () => {
      const h = harness(`${prefix}/price-audit-alert/index.ts`, { matching: true });
      expect(await (await h.send({ priceIds: [priceId] })).json()).toMatchObject({ inserted: 0, emailed: false });
      expect([h.sent, h.writes]).toEqual([[], []]);
    });
    it("rejects signed-in non-admins", async () => {
      const h = harness(`${prefix}/price-audit-alert/index.ts`, { admin: false });
      expect((await h.send({ priceIds: [priceId] })).status).toBe(403);
      expect([h.sent, h.writes, h.lookups]).toEqual([[], [], []]);
    });
  });
}
