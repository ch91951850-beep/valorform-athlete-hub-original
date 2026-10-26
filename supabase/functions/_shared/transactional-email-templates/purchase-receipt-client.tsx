import * as React from "npm:react@18.3.1";
import {
  Body,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Link,
  Preview,
  Section,
  Text,
} from "npm:@react-email/components@0.0.22";
import type { TemplateEntry } from "./registry.ts";

interface Item {
  name: string;
  price: string;
  quantity?: number;
  duration?: string;
}

interface Props {
  customerName?: string;
  items?: Item[];
  total?: string;
  currency?: string;
  orderDate?: string;
  renewalDate?: string | null;
  billingMode?: "payment" | "subscription";
  serviceLocation?: string | null;
  invoiceUrl?: string | null;
  receiptUrl?: string | null;
  displayId?: string;
}

const LOCATION_LABELS: Record<string, string> = {
  munich: "Munich and surrounding area (in person)",
  online: "Online (remote)",
};
const formatLocation = (loc?: string | null) => (loc ? LOCATION_LABELS[loc] || loc : null);

// ===== Brand tokens =====
const C = {
  ink: "#0B0F14",
  fg: "#111827",
  body: "#374151",
  muted: "#6B7280",
  rule: "#E5E7EB",
  surface: "#FFFFFF",
  panel: "#0B0F14",
  panelFg: "#F9FAFB",
  panelMuted: "#9CA3AF",
  accent: "#F97316",
  accentSoft: "#FFF7ED",
  accentRule: "#FED7AA",
  success: "#16A34A",
};

const main = { backgroundColor: "#FFFFFF", fontFamily: '"Helvetica Neue", Arial, sans-serif', color: C.fg, margin: 0 };
const wrap = { maxWidth: "640px", margin: "0 auto", padding: "0" };

// Bold dark hero
const hero = {
  background: C.panel,
  padding: "36px 32px 28px",
  borderTopLeftRadius: "0",
  borderTopRightRadius: "0",
};
const heroAccent = {
  width: "36px",
  height: "4px",
  background: C.accent,
  marginBottom: "20px",
  display: "block" as const,
};
const brand = {
  color: C.surface,
  margin: 0,
  fontSize: "30px",
  letterSpacing: "6px",
  fontWeight: 800 as const,
  lineHeight: 1,
};
const slogan = {
  color: C.panelMuted,
  margin: "10px 0 0",
  fontSize: "12px",
  letterSpacing: "3px",
  textTransform: "uppercase" as const,
};
const heroLine = { color: C.surface, margin: "20px 0 0", fontSize: "22px", fontWeight: 600 as const, lineHeight: 1.25 };
const heroSub = { color: C.panelMuted, margin: "6px 0 0", fontSize: "13px" };

// Body container
const section = { padding: "28px 32px 0" };
const greeting = { fontSize: "15px", color: C.body, margin: 0, lineHeight: 1.55 };

// Receipt summary tile
const summaryGrid = { padding: "24px 32px 4px" };
const cellLabel = {
  fontSize: "10px",
  letterSpacing: "1.5px",
  textTransform: "uppercase" as const,
  color: C.muted,
  margin: 0,
};
const cellValue = { fontSize: "14px", color: C.fg, fontWeight: 600 as const, margin: "4px 0 0" };

// Items
const itemsBox = { padding: "8px 32px 0" };
const itemRow = { padding: "14px 0", borderBottom: `1px solid ${C.rule}`, fontSize: "14px" };
const itemName = { margin: 0, fontWeight: 600 as const, color: C.fg, fontSize: "15px" };
const itemMeta = { margin: "4px 0 0", color: C.muted, fontSize: "12px" };
const itemPrice = { margin: "6px 0 0", color: C.fg, fontSize: "14px" };

// Total bar (orange accent)
const totalBar = {
  margin: "16px 32px 0",
  padding: "18px 20px",
  background: C.ink,
  borderLeft: `4px solid ${C.accent}`,
  display: "block" as const,
};
const totalLabel = {
  color: C.panelMuted,
  fontSize: "11px",
  letterSpacing: "2px",
  textTransform: "uppercase" as const,
  margin: 0,
};
const totalValue = {
  color: C.surface,
  fontSize: "26px",
  fontWeight: 700 as const,
  margin: "4px 0 0",
  letterSpacing: "0.5px",
};

// CTA panels
const ctaPanel = {
  margin: "24px 32px 0",
  padding: "18px 20px",
  background: C.accentSoft,
  border: `1px solid ${C.accentRule}`,
  borderRadius: "4px",
};
const ctaHead = { margin: 0, color: "#9A3412", fontWeight: 700 as const, fontSize: "14px" };
const ctaBody = { margin: "8px 0 0", color: "#7C2D12", fontSize: "13px", lineHeight: 1.6 };
const btn = {
  display: "inline-block",
  background: C.accent,
  color: "#FFFFFF",
  padding: "12px 22px",
  borderRadius: "4px",
  textDecoration: "none",
  fontWeight: 700 as const,
  fontSize: "13px",
  letterSpacing: "0.5px",
  textTransform: "uppercase" as const,
};

const noteBox = {
  margin: "20px 32px 0",
  padding: "14px 16px",
  background: "#F9FAFB",
  borderRadius: "4px",
  fontSize: "13px",
  color: C.body,
  lineHeight: 1.5,
};

const footerWrap = { padding: "32px 32px 28px", textAlign: "center" as const };
const footerRule = { borderColor: C.rule, margin: "28px 0 14px" };
const footerSlogan = {
  color: C.fg,
  fontSize: "13px",
  letterSpacing: "2px",
  margin: 0,
  fontWeight: 700 as const,
  textTransform: "uppercase" as const,
};
const footerMeta = { color: C.muted, fontSize: "11px", margin: "8px 0 0" };

const Email = ({
  customerName,
  items = [],
  total = "",
  orderDate,
  renewalDate,
  billingMode = "payment",
  serviceLocation,
  invoiceUrl,
  receiptUrl,
  displayId,
}: Props) => {
  const date = orderDate || new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  const locationLabel = formatLocation(serviceLocation);
  const firstName = customerName?.split(" ")[0];
  return (
    <Html lang="en" dir="ltr">
      <Head />
      <Preview>
        Receipt {displayId ? `#${displayId}` : ""} — {total} • Thank you for trusting Valorform.
      </Preview>
      <Body style={main}>
        <Container style={wrap}>
          {/* HERO */}
          <Section style={hero}>
            <span style={heroAccent} />
            <Heading style={brand}>VALORFORM</Heading>
            <Text style={slogan}>Built on Science · Driven by You</Text>
            <Text style={heroLine}>{firstName ? `Thank you, ${firstName}.` : "Thank you for your purchase."}</Text>
            <Text style={heroSub}>Your training journey is officially underway.</Text>
            {displayId ? (
              <Text style={{ color: "#9CA3AF", margin: "14px 0 0", fontSize: "11px", letterSpacing: "2px" }}>
                RECEIPT #<span style={{ color: "#FFFFFF", fontWeight: 700 }}>{displayId}</span>
              </Text>
            ) : null}
          </Section>

          {/* META */}
          <Section style={summaryGrid}>
            <Section style={{ display: "inline-block", width: "50%" }}>
              <Text style={cellLabel}>Receipt date</Text>
              <Text style={cellValue}>{date}</Text>
            </Section>
            <Section style={{ display: "inline-block", width: "50%" }}>
              <Text style={cellLabel}>Billing</Text>
              <Text style={cellValue}>{billingMode === "subscription" ? "Subscription" : "One-time"}</Text>
            </Section>
          </Section>

          {/* ITEMS */}
          <Section style={itemsBox}>
            <Text style={{ ...cellLabel, marginTop: "20px" }}>What you bought</Text>
            {items.map((it, i) => (
              <Section key={i} style={itemRow}>
                <Text style={itemName}>{it.name}</Text>
                {it.duration ? <Text style={itemMeta}>{it.duration}</Text> : null}
                <Text style={itemPrice}>
                  {(it.quantity || 1) > 1 ? `Qty ${it.quantity} · ` : ""}
                  {it.price}
                </Text>
              </Section>
            ))}
          </Section>

          {/* TOTAL BAR */}
          <Section style={totalBar}>
            <Text style={totalLabel}>Total paid</Text>
            <Text style={totalValue}>{total}</Text>
          </Section>

          {/* Renewal info */}
          {billingMode === "subscription" && renewalDate ? (
            <Section style={noteBox}>
              <Text style={{ margin: 0 }}>
                <strong style={{ color: C.fg }}>Next renewal: </strong>
                {new Date(renewalDate).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}
              </Text>
              <Text style={{ margin: "6px 0 0", color: C.muted }}>
                Cancel or switch plans anytime from your dashboard.
              </Text>
            </Section>
          ) : null}

          {locationLabel ? (
            <Section style={noteBox}>
              <Text style={{ margin: 0 }}>
                <strong style={{ color: C.fg }}>Where you'll train: </strong>
                {locationLabel}
              </Text>
            </Section>
          ) : null}

          {/* Action panel */}
          <Section style={ctaPanel}>
            <Text style={ctaHead}>One quick step to lock in your first session</Text>
            <Text style={ctaBody}>
              Reply with your <strong>phone number</strong> and the <strong>days &amp; times you're available</strong>.
              Or write to <strong>confirming-appointment@valorform.com</strong> — we'll confirm your slot within 24
              hours.
            </Text>
          </Section>

          {/* Receipt PDF (primary) — platform email queue doesn't support
              file attachments, so we send a signed download button instead. */}
          {receiptUrl ? (
            <Section style={{ textAlign: "center", margin: "24px 32px 0" }}>
              <Link href={receiptUrl} style={btn}>
                Download receipt PDF
              </Link>
              <Text style={{ margin: "10px 0 0", color: C.muted, fontSize: "11px" }}>
                Receipt {displayId ? `#${displayId} · ` : ""}link valid for 7 days
              </Text>
            </Section>
          ) : null}
          {invoiceUrl ? (
            <Section style={{ textAlign: "center", margin: "12px 32px 0" }}>
              <Link
                href={invoiceUrl}
                style={{ ...btn, background: "#fff", color: C.accent, border: `2px solid ${C.accent}` }}
              >
                Download invoice PDF
              </Link>
            </Section>
          ) : null}

          {/* FOOTER */}
          <Section style={footerWrap}>
            <Hr style={footerRule} />
            <Text style={footerSlogan}>BUILT ON SCIENCE · DRIVEN BY YOU</Text>
            <Text style={footerMeta}>
              Valorform © {new Date().getFullYear()} · Performance training, periodised &amp; personal.
            </Text>
            <Text style={{ ...footerMeta, marginTop: "4px" }}>
              Questions? Write to{" "}
              <Link href="mailto:inquiry@valorform.com" style={{ color: C.accent, fontWeight: 600 }}>
                inquiry@valorform.com
              </Link>
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
};

export const template = {
  component: Email,
  subject: (d: Record<string, unknown>) => {
    const id = (d?.displayId as string) || "";
    const total = (d?.total as string) || "Valorform";
    return id
      ? `Receipt #${id} — Thank you for your purchase (${total})`
      : `Receipt — Thank you for your purchase (${total})`;
  },
  displayName: "Purchase receipt (client)",
  mandatory: true,
  previewData: {
    customerName: "Alex Sample",
    displayId: "A3kP9z",
    items: [{ name: "VO2 Max Test", price: "€149.00", quantity: 1, duration: "1 session" }],
    total: "€149.00",
    billingMode: "payment",
  },
} satisfies TemplateEntry;
