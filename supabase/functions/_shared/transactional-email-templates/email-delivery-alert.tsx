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

interface Failure {
  template_name: string;
  recipient_email: string;
  status: string;
  error_message?: string;
  created_at: string;
  message_id: string;
}

interface Props {
  failures?: Failure[];
  dashboardUrl?: string;
}

const main = { backgroundColor: "#ffffff", fontFamily: "Arial, sans-serif", color: "#111827" };
const container = { maxWidth: "680px", margin: "0 auto", padding: "32px 24px" };
const header = {
  textAlign: "center" as const,
  borderBottom: "3px solid #dc2626",
  paddingBottom: "16px",
  marginBottom: "24px",
};
const brand = { color: "#dc2626", margin: 0, fontSize: "22px", letterSpacing: "1px" };
const card = {
  padding: "12px 14px",
  border: "1px solid #fecaca",
  borderRadius: "8px",
  margin: "8px 0",
  background: "#fef2f2",
  fontSize: "13px",
};
const label = {
  color: "#7f1d1d",
  fontSize: "11px",
  margin: "4px 0 0",
  textTransform: "uppercase" as const,
  letterSpacing: "0.5px",
};
const value = { margin: 0, fontSize: "14px", fontWeight: 600 as const };
const cta = { color: "#f97316", fontWeight: 700 as const };

const Email = ({ failures = [], dashboardUrl = "https://valorform.com/admin/email-health" }: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>{failures.length} email delivery failure(s)</Preview>
    <Body style={main}>
      <Container style={container}>
        <Section style={header}>
          <Heading style={brand}>VALORFORM • Email delivery alert</Heading>
        </Section>
        <Text>
          {failures.length === 1
            ? "1 email could not be delivered."
            : `${failures.length} emails could not be delivered.`}{" "}
          Details below.
        </Text>
        {failures.map((f, i) => (
          <Section key={i} style={card}>
            <Text style={label}>Recipient</Text>
            <Text style={value}>{f.recipient_email}</Text>
            <Text style={label}>Template</Text>
            <Text style={value}>{f.template_name}</Text>
            <Text style={label}>Status</Text>
            <Text style={value}>{f.status}</Text>
            {f.error_message ? (
              <>
                <Text style={label}>Error</Text>
                <Text style={{ ...value, fontWeight: 400, fontFamily: "monospace", fontSize: "12px" }}>
                  {f.error_message}
                </Text>
              </>
            ) : null}
            <Text style={label}>When</Text>
            <Text style={value}>{new Date(f.created_at).toLocaleString("en-GB")}</Text>
          </Section>
        ))}
        <Hr style={{ borderColor: "#e5e7eb", margin: "20px 0 12px" }} />
        <Text>
          Open the dashboard for full history:{" "}
          <Link href={dashboardUrl} style={cta}>
            Email Health
          </Link>
        </Text>
      </Container>
    </Body>
  </Html>
);

export const template = {
  component: Email,
  subject: (d: Record<string, unknown>) => {
    const n = Array.isArray(d?.failures) ? (d.failures as unknown[]).length : 0;
    return `[Valorform] ${n} email delivery failure${n === 1 ? "" : "s"}`;
  },
  displayName: "Email delivery alert (admin)",
  mandatory: true,
  to: "failed@valorform.com",
  previewData: {
    failures: [
      {
        template_name: "purchase-receipt-client",
        recipient_email: "client@example.com",
        status: "dlq",
        error_message: "SMTP 550 mailbox not found",
        created_at: new Date().toISOString(),
        message_id: "receipt-client-abc",
      },
    ],
  },
} satisfies TemplateEntry;
