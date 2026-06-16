import * as React from 'npm:react@18.3.1'
import {
  Body, Container, Head, Heading, Hr, Html, Link, Preview, Section, Text,
} from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

interface Item { name: string; price: string; quantity?: number; duration?: string }
interface Props {
  customerEmail?: string
  customerName?: string
  items?: Item[]
  total?: string
  renewalDate?: string | null
  invoiceUrl?: string | null
  stripeSubscriptionId?: string
}

const main = { backgroundColor: '#ffffff', fontFamily: 'Arial, sans-serif', color: '#111827' }
const container = { maxWidth: '640px', margin: '0 auto', padding: '32px 24px' }
const header = { textAlign: 'center' as const, borderBottom: '3px solid #f97316', paddingBottom: '16px', marginBottom: '24px' }
const brand = { color: '#f97316', margin: 0, fontSize: '24px', letterSpacing: '2px' }
const label = { color: '#6b7280', fontSize: '12px', margin: '12px 0 2px', textTransform: 'uppercase' as const, letterSpacing: '0.5px' }
const value = { margin: 0, fontSize: '15px', fontWeight: 600 }
const itemRow = { padding: '10px 0', borderBottom: '1px solid #e5e7eb', fontSize: '14px' }
const totalRow = { padding: '14px 0', fontWeight: 700, fontSize: '18px', color: '#16a34a', textAlign: 'right' as const }
const cta = { color: '#f97316', fontWeight: 600 as const }

const Email = ({ customerEmail = '', customerName, items = [], total = '', renewalDate, invoiceUrl, stripeSubscriptionId }: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Renewal: {customerEmail} — {total}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Section style={header}>
          <Heading style={brand}>VALORFORM • Renewal received</Heading>
        </Section>

        <Text style={label}>Client</Text>
        <Text style={value}>{customerName || '—'}</Text>

        <Text style={label}>Email</Text>
        <Text style={value}>
          <Link href={`mailto:${customerEmail}`} style={cta}>{customerEmail}</Link>
        </Text>

        {renewalDate ? (
          <>
            <Text style={label}>Next renewal</Text>
            <Text style={value}>{new Date(renewalDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</Text>
          </>
        ) : null}

        {stripeSubscriptionId ? (
          <>
            <Text style={label}>Subscription</Text>
            <Text style={{ ...value, fontFamily: 'monospace', fontSize: '12px' }}>{stripeSubscriptionId}</Text>
          </>
        ) : null}

        <Hr style={{ borderColor: '#e5e7eb', margin: '24px 0 8px' }} />
        <Text style={label}>Items</Text>
        <Section>
          {items.map((it, i) => (
            <Section key={i} style={itemRow}>
              <Text style={{ margin: 0, fontWeight: 600 }}>{it.name}</Text>
              {it.duration ? <Text style={{ margin: '2px 0 0', color: '#6b7280', fontSize: '13px' }}>{it.duration}</Text> : null}
              <Text style={{ margin: '2px 0 0' }}>{(it.quantity || 1) > 1 ? `Qty ${it.quantity} • ` : ''}{it.price}</Text>
            </Section>
          ))}
        </Section>
        <Section style={totalRow}>Total: {total}</Section>

        {invoiceUrl ? (
          <Text style={{ marginTop: 16 }}>
            <Link href={invoiceUrl} style={cta}>Download invoice (PDF)</Link>
            <span style={{ color: '#6b7280', fontSize: '12px' }}> &nbsp;Link valid 7 days</span>
          </Text>
        ) : null}
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: Email,
  subject: (d: Record<string, unknown>) => `Renewal: ${(d?.customerEmail as string) || 'client'} — ${(d?.total as string) || ''}`.trim(),
  displayName: 'Subscription renewal (admin)',
  mandatory: true,
  to: 'startupidea2026@gmail.com',
  previewData: {
    customerEmail: 'client@example.com',
    customerName: 'Alex',
    items: [{ name: 'Elite Athlete Pack 2', price: '€199.00', quantity: 1 }],
    total: '€199.00',
  },
} satisfies TemplateEntry
