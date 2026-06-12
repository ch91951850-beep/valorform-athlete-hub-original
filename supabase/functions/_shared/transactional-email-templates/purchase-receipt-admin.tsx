import * as React from 'npm:react@18.3.1'
import {
  Body, Container, Head, Heading, Hr, Html, Link, Preview, Section, Text,
} from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

interface Item {
  name: string
  price: string
  quantity?: number
  duration?: string
}

interface Props {
  customerEmail?: string
  customerName?: string
  items?: Item[]
  total?: string
  currency?: string
  orderDate?: string
  renewalDate?: string | null
  billingMode?: 'payment' | 'subscription'
  stripeSessionId?: string
  serviceLocation?: string | null
}

const LOCATION_LABELS: Record<string, string> = {
  munich: 'Munich and surrounding area (in person)',
  online: 'Online (remote)',
}
const formatLocation = (loc?: string | null) =>
  loc ? (LOCATION_LABELS[loc] || loc) : '—'

const main = { backgroundColor: '#ffffff', fontFamily: 'Arial, sans-serif', color: '#111827' }
const container = { maxWidth: '640px', margin: '0 auto', padding: '32px 24px' }
const header = { textAlign: 'center' as const, borderBottom: '3px solid #f97316', paddingBottom: '16px', marginBottom: '24px' }
const brand = { color: '#f97316', margin: 0, fontSize: '24px', letterSpacing: '2px' }
const label = { color: '#6b7280', fontSize: '12px', margin: '12px 0 2px', textTransform: 'uppercase' as const, letterSpacing: '0.5px' }
const value = { margin: 0, fontSize: '15px', fontWeight: 600 }
const itemRow = { padding: '10px 0', borderBottom: '1px solid #e5e7eb', fontSize: '14px' }
const totalRow = { padding: '14px 0', fontWeight: 700, fontSize: '18px', color: '#16a34a', textAlign: 'right' as const }
const cta = { color: '#f97316', fontWeight: 600 }
const footer = { color: '#9ca3af', fontSize: '12px', textAlign: 'center' as const, marginTop: '24px' }

const Email = ({
  customerEmail = '',
  customerName,
  items = [],
  total = '',
  orderDate,
  renewalDate,
  billingMode = 'payment',
  stripeSessionId,
  serviceLocation,
}: Props) => {
  const date = orderDate || new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
  return (
    <Html lang="en" dir="ltr">
      <Head />
      <Preview>New purchase: {total} from {customerEmail}</Preview>
      <Body style={main}>
        <Container style={container}>
          <Section style={header}>
            <Heading style={brand}>VALORFORM • New purchase</Heading>
          </Section>

          <Text style={label}>Date</Text>
          <Text style={value}>{date}</Text>

          <Text style={label}>Client name</Text>
          <Text style={value}>{customerName || '—'}</Text>

          <Text style={label}>Client email</Text>
          <Text style={value}>
            <Link href={`mailto:${customerEmail}`} style={cta}>{customerEmail}</Link>
          </Text>

          <Text style={label}>Billing</Text>
          <Text style={value}>
            {billingMode === 'subscription' ? 'Subscription' : 'One-time payment'}
            {billingMode === 'subscription' && renewalDate
              ? ` • Renews ${new Date(renewalDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}`
              : ''}
          </Text>

          <Text style={label}>Service location</Text>
          <Text style={value}>{formatLocation(serviceLocation)}</Text>


          {stripeSessionId ? (
            <>
              <Text style={label}>Stripe session</Text>
              <Text style={{ ...value, fontFamily: 'monospace', fontSize: '12px' }}>{stripeSessionId}</Text>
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

          <Text style={{ marginTop: 16, color: '#6b7280', fontSize: '13px' }}>
            Reply directly to this email or contact the client at{' '}
            <Link href={`mailto:${customerEmail}`} style={cta}>{customerEmail}</Link> to schedule their first session.
          </Text>

          <Text style={footer}>Valorform admin notification</Text>
        </Container>
      </Body>
    </Html>
  )
}

export const template = {
  component: Email,
  subject: (data: Record<string, unknown>) => {
    const who = (data?.customerName as string) || (data?.customerEmail as string) || 'a client'
    const total = (data?.total as string) || ''
    return `New purchase from ${who}${total ? ` — ${total}` : ''}`
  },
  displayName: 'Purchase receipt (admin)',
  mandatory: true,
  to: 'startupidea2026@gmail.com',
  previewData: {
    customerEmail: 'client@example.com',
    customerName: 'Alex Sample',
    items: [{ name: 'VO2 Max Test', price: '€149.00', quantity: 1, duration: '1 session' }],
    total: '€149.00',
    billingMode: 'payment',
  },
} satisfies TemplateEntry
