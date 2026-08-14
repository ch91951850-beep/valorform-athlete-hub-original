import * as React from "npm:react@18.3.1";
import {
  Body,
  Container,
  Head,
  Heading,
  Html,
  Link,
  Preview,
  Section,
  Text,
  Hr,
} from "npm:@react-email/components@0.0.22";
import type { TemplateEntry } from "./registry.ts";

interface MethodCheck {
  method: string;
  enabled: boolean;
  detail: string;
}
interface Props {
  mode?: string;
  disabled?: MethodCheck[];
  all?: MethodCheck[];
  dashboardUrl?: string;
}

const main = { backgroundColor: "#ffffff", fontFamily: "Arial, sans-serif", color: "#111827" };
const container = { maxWidth: "680px", margin: "0 auto", padding: "32px 24px" };
const header = {
  textAlign: "center" as const,
  borderBottom: "3px solid #f97316",
  paddingBottom: "16px",
  marginBottom: "24px",
};
const brand = { color: "#f97316", margin: 0, fontSize: "22px", letterSpacing: "1px" };
const card = {
  padding: "12px 14px",
  border: "1px solid #fed7aa",
  borderRadius: "8px",
  margin: "8px 0",
  background: "#fff7ed",
  fontSize: "13px",
};
const label = {
  color: "#7c2d12",
  fontSize: "11px",
  margin: "4px 0 0",
  textTransform: "uppercase" as const,
  letterSpacing: "0.5px",
};
const value = { margin: 0, fontSize: "14px", fontWeight: 600 as const };
const cta = { color: "#f97316", fontWeight: 700 as const };

const Email = ({ mode = "live", disabled = [], all = [], dashboardUrl = "https://valorform.com/admin" }: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>
      {disabled.length} payment method(s) disabled in Stripe {mode}
    </Preview>
    <Body style={main}>
      <Container style={container}>
        <Section style={header}>
          <Heading style={brand}>VALORFORM • Payment methods alert</Heading>
        </Section>
        <Text>
          Daily Stripe ({mode}) payment-methods check found <b>{disabled.length}</b> disabled method(s). Clients may not
          be able to pay with these.
        </Text>
        {disabled.map((c, i) => (
          <Section key={i} style={card}>
            <Text style={label}>Method</Text>
            <Text style={value}>{c.method}</Text>
            <Text style={label}>Status</Text>
            <Text style={{ ...value, color: "#b91c1c" }}>Disabled</Text>
            <Text style={label}>Detail</Text>
            <Text style={{ ...value, fontWeight: 400, fontSize: "12px" }}>{c.detail}</Text>
          </Section>
        ))}
        <Hr style={{ borderColor: "#e5e7eb", margin: "20px 0 12px" }} />
        <Text style={{ fontSize: "12px", color: "#6b7280" }}>
          Full status: {all.map((c) => `${c.method}: ${c.enabled ? "✓" : "✗"}`).join(" · ")}
        </Text>
        <Text>
          Fix in Stripe Dashboard → Settings → Payment methods, then re-check from{" "}
          <Link href={dashboardUrl} style={cta}>
            Admin
          </Link>
          .
        </Text>
      </Container>
    </Body>
  </Html>
);

export const template = {
  component: Email,
  subject: (d: Record<string, unknown>) => {
    const arr = Array.isArray(d?.disabled) ? (d.disabled as unknown[]) : [];
    return `[Valorform] ${arr.length} payment method${arr.length === 1 ? "" : "s"} disabled in Stripe`;
  },
  displayName: "Payment methods alert (admin)",
  mandatory: true,
  to: "alertnotdelivered@valorform.com",
  previewData: {
    mode: "live",
    disabled: [{ method: "PayPal", enabled: false, detail: "Not enabled — turn it on in Stripe Dashboard." }],
    all: [
      { method: "Card", enabled: true, detail: "on" },
      { method: "Apple Pay", enabled: true, detail: "on" },
      { method: "Google Pay", enabled: true, detail: "on" },
      { method: "PayPal", enabled: false, detail: "off" },
      { method: "Link", enabled: true, detail: "on" },
    ],
  },
} satisfies TemplateEntry;
