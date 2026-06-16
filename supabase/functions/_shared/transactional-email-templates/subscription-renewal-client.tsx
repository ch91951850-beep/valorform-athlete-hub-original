import * as React from 'npm:react@18.3.1'
import {
  Body, Container, Head, Heading, Hr, Html, Link, Preview, Section, Text,
} from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

interface Item { name: string; price: string; quantity?: number; duration?: string }

interface Props {
  customerName?: string
  items?: Item[]
  total?: string
  renewalDate?: string | null
  invoiceUrl?: string | null
}

const main = { backgroundColor: '#ffffff', fontFamily: 'Arial, sans-serif', color: '#1f2937' }
const container = { maxWidth: '640px', margin: '0 auto', padding: '32px 24px' }
const header = { textAlign: 'center' as const, borderBottom: '3px solid #f97316', paddingBottom: '16px', marginBottom: '24px' }
const brand = { color: '#f97316', margin: 0, fontSize: '28px', letterSpacing: '2px' }
const tagline = { color: '#6b7280', margin: '4px 0 0', fontSize: '13px' }
const rowStyle = { padding: '12px 0', borderBottom: '1px solid #e5e7eb', fontSize: '14px' }
const totalRow = { padding: '16px 0', fontWeight: 700, fontSize: '18px', color: '#f97316', textAlign: 'right' as const }
const noteBox = { background: '#f9fafb', borderRadius: '8px', padding: '16px', marginTop: '20px', fontSize: '14px', color: '#374151' }
const btn = { display: 'inline-block', background: '#f97316', color: '#ffffff', padding: '12px 22px', borderRadius: '8px', textDecoration: 'none', fontWeight: 700 as const }
const footer = { color: '#9ca3af', fontSize: '12px', textAlign: 'center' as const, marginTop: '32px' }

const Email = ({ customerName, items = [], total = '', renewalDate, invoiceUrl }: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Your Valorform subscription renewed — {total}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Section style={header}>
          <Heading style={brand}>VALORFORM</Heading>
          <Text style={tagline}>Built on Science. Driven by You.</Text>
        </Section>

        <Heading as="h2" style={{ fontSize: '20px', margin: '0 0 8px' }}>Subscription renewed</Heading>
        <Text style={{ margin: '8px 0 16px' }}>
          {customerName ? `Hi ${customerName}, thanks for staying with Valorform.` : 'Thanks for staying with Valorform.'} Your subscription was renewed successfully.
        </Text>

        <Section>
          {items.map((it, i) => (
            <Section key={i} style={rowStyle}>
              <Text style={{ margin: 0, fontWeight: 600 }}>{it.name}</Text>
              {it.duration ? <Text style={{ margin: '4px 0 0', color: '#6b7280', fontSize: '13px' }}>{it.duration}</Text> : null}
              <Text style={{ margin: '4px 0 0' }}>{(it.quantity || 1) > 1 ? `Qty ${it.quantity} • ` : ''}{it.price}</Text>
            </Section>
          ))}
        </Section>

        <Section style={totalRow}>Total: {total}</Section>

        {renewalDate ? (
          <Section style={noteBox}>
            <Text style={{ margin: 0 }}><strong>Next renewal:</strong> {new Date(renewalDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</Text>
            <Text style={{ margin: '6px 0 0', color: '#6b7280' }}>Cancel anytime from your dashboard.</Text>
          </Section>
        ) : null}

        {invoiceUrl ? (
          <Section style={{ textAlign: 'center', margin: '24px 0' }}>
            <Link href={invoiceUrl} style={btn}>Download invoice (PDF)</Link>
            <Text style={{ margin: '8px 0 0', color: '#6b7280', fontSize: '12px' }}>Link valid for 7 days</Text>
          </Section>
        ) : null}

        <Hr style={{ borderColor: '#e5e7eb', margin: '32px 0 12px' }} />
        <Text style={footer}>Valorform © {new Date().getFullYear()} • All rights reserved</Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: Email,
  subject: (d: Record<string, unknown>) => `Subscription renewed — ${(d?.total as string) || 'Valorform'}`,
  displayName: 'Subscription renewal (client)',
  mandatory: true,
  previewData: {
    customerName: 'Alex',
    items: [{ name: 'Elite Athlete Pack 2', price: '€199.00', quantity: 1, duration: '1 month' }],
    total: '€199.00',
    renewalDate: new Date(Date.now() + 30 * 86400000).toISOString(),
  },
} satisfies TemplateEntry
