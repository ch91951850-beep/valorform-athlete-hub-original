import * as React from 'npm:react@18.3.1'
import {
  Body, Container, Head, Heading, Hr, Html, Link, Preview, Section, Text,
} from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

interface Item { name: string; price: string; quantity?: number; duration?: string }

interface Props {
  customerEmail?: string
  customerName?: string
  customerPhone?: string
  items?: Item[]
  total?: string
  currency?: string
  orderDate?: string
  renewalDate?: string | null
  billingMode?: 'payment' | 'subscription'
  stripeSessionId?: string
  serviceLocation?: string | null
  displayId?: string
  receiptUrl?: string | null
}

const LOCATION_LABELS: Record<string, string> = {
  munich: 'Munich and surrounding area (in person)',
  online: 'Online (remote)',
}
const formatLocation = (loc?: string | null) => loc ? (LOCATION_LABELS[loc] || loc) : '—'

const C = {
  ink: '#0B0F14', fg: '#111827', body: '#374151', muted: '#6B7280',
  rule: '#E5E7EB', surface: '#FFFFFF', panelMuted: '#9CA3AF',
  accent: '#F97316', success: '#16A34A', successSoft: '#ECFDF5',
}

const main = { backgroundColor: '#FFFFFF', fontFamily: '"Helvetica Neue", Arial, sans-serif', color: C.fg, margin: 0 }
const wrap = { maxWidth: '640px', margin: '0 auto' }

const hero = { background: C.ink, padding: '28px 32px' }
const accentBar = { width: '36px', height: '4px', background: C.accent, marginBottom: '16px', display: 'block' as const }
const brand = { color: C.surface, margin: 0, fontSize: '14px', letterSpacing: '4px', fontWeight: 700 as const }
const heroTitle = { color: C.surface, margin: '12px 0 0', fontSize: '22px', fontWeight: 700 as const, lineHeight: 1.25 }
const heroTotal = { color: C.accent, margin: '6px 0 0', fontSize: '28px', fontWeight: 800 as const, letterSpacing: '0.5px' }

const sec = { padding: '20px 32px 0' }
const label = { fontSize: '10px', letterSpacing: '1.5px', textTransform: 'uppercase' as const, color: C.muted, margin: '14px 0 4px' }
const val = { margin: 0, fontSize: '14px', color: C.fg, fontWeight: 600 as const, lineHeight: 1.4 }
const linkStyle = { color: C.accent, textDecoration: 'none', fontWeight: 700 as const }

const itemsBox = { padding: '8px 32px 0' }
const itemRow = { padding: '12px 0', borderBottom: `1px solid ${C.rule}`, fontSize: '14px' }
const totalRow = { padding: '16px 32px 0', textAlign: 'right' as const }

const ctaPanel = {
  margin: '24px 32px 0',
  padding: '16px 18px',
  background: C.successSoft,
  borderLeft: `4px solid ${C.success}`,
  borderRadius: '4px',
}
const ctaText = { margin: 0, color: '#065F46', fontSize: '13px', lineHeight: 1.6 }

const footer = { padding: '24px 32px 28px', textAlign: 'center' as const, color: C.muted, fontSize: '11px' }

const Email = ({
  customerEmail = '', customerName, customerPhone, items = [], total = '',
  orderDate, renewalDate, billingMode = 'payment',
  stripeSessionId, serviceLocation, displayId, receiptUrl,
}: Props) => {
  const date = orderDate || new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
  return (
    <Html lang="en" dir="ltr">
      <Head />
      <Preview>New {billingMode === 'subscription' ? 'subscription' : 'sale'}: {total} from {customerEmail}</Preview>
      <Body style={main}>
        <Container style={wrap}>
          <Section style={hero}>
            <span style={accentBar} />
            <Heading style={brand}>VALORFORM · ADMIN</Heading>
            <Text style={heroTitle}>
              New {billingMode === 'subscription' ? 'subscription' : 'sale'}
              {customerName ? ` from ${customerName}` : ''}
              {displayId ? ` · #${displayId}` : ''}
            </Text>
            <Text style={heroTotal}>{total}</Text>
          </Section>

          <Section style={sec}>
            <Section style={{ display: 'inline-block', width: '50%', verticalAlign: 'top' }}>
              <Text style={label}>Client</Text>
              <Text style={val}>{customerName || '—'}</Text>
              <Text style={{ margin: '2px 0 0' }}>
                <Link href={`mailto:${customerEmail}`} style={linkStyle}>{customerEmail}</Link>
              </Text>
              {customerPhone ? (
                <Text style={{ margin: '2px 0 0' }}>
                  <Link href={`tel:${customerPhone}`} style={linkStyle}>{customerPhone}</Link>
                </Text>
              ) : null}
            </Section>
            <Section style={{ display: 'inline-block', width: '50%', verticalAlign: 'top' }}>
              <Text style={label}>Date</Text>
              <Text style={val}>{date}</Text>
              {displayId ? (<>
                <Text style={{ ...label, marginTop: '10px' }}>Receipt #</Text>
                <Text style={{ ...val, fontFamily: 'monospace' }}>{displayId}</Text>
              </>) : null}
            </Section>
          </Section>

          <Section style={sec}>
            <Section style={{ display: 'inline-block', width: '50%', verticalAlign: 'top' }}>
              <Text style={label}>Billing</Text>
              <Text style={val}>
                {billingMode === 'subscription' ? 'Subscription' : 'One-time payment'}
                {billingMode === 'subscription' && renewalDate
                  ? ` · Renews ${new Date(renewalDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}`
                  : ''}
              </Text>
            </Section>
            <Section style={{ display: 'inline-block', width: '50%', verticalAlign: 'top' }}>
              <Text style={label}>Service location</Text>
              <Text style={val}>{formatLocation(serviceLocation)}</Text>
            </Section>
          </Section>

          {stripeSessionId ? (
            <Section style={sec}>
              <Text style={label}>Stripe session</Text>
              <Text style={{ ...val, fontFamily: 'monospace', fontSize: '11px', wordBreak: 'break-all' }}>{stripeSessionId}</Text>
            </Section>
          ) : null}

          <Section style={itemsBox}>
            <Text style={{ ...label, marginTop: '20px' }}>Items</Text>
            {items.map((it, i) => (
              <Section key={i} style={itemRow}>
                <Text style={{ margin: 0, fontWeight: 600, color: C.fg }}>{it.name}</Text>
                {it.duration ? <Text style={{ margin: '2px 0 0', color: C.muted, fontSize: '12px' }}>{it.duration}</Text> : null}
                <Text style={{ margin: '4px 0 0', color: C.body }}>
                  {(it.quantity || 1) > 1 ? `Qty ${it.quantity} · ` : ''}{it.price}
                </Text>
              </Section>
            ))}
          </Section>
          <Section style={totalRow}>
            <Text style={{ margin: 0, color: C.muted, fontSize: '11px', letterSpacing: '1.5px', textTransform: 'uppercase' }}>Total</Text>
            <Text style={{ margin: '4px 0 0', fontSize: '22px', fontWeight: 800, color: C.success }}>{total}</Text>
          </Section>

          <Section style={ctaPanel}>
            <Text style={ctaText}>
              <strong>Next step:</strong> reach out to{' '}
              <Link href={`mailto:${customerEmail}`} style={linkStyle}>{customerEmail}</Link>{' '}
              within 24 hours to schedule their first session.
            </Text>
          </Section>

          <Hr style={{ borderColor: C.rule, margin: '28px 32px 0' }} />
          <Section style={footer}>
            <Text style={{ margin: 0, color: C.fg, fontWeight: 700, letterSpacing: '2px', textTransform: 'uppercase', fontSize: '12px' }}>
              VALORFORM · BUILT ON SCIENCE
            </Text>
            <Text style={{ margin: '6px 0 0' }}>Admin notification · Valorform © {new Date().getFullYear()}</Text>
          </Section>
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
    const id = (data?.displayId as string) || ''
    const idPart = id ? ` [#${id}]` : ''
    return `New ${data?.billingMode === 'subscription' ? 'subscription' : 'sale'} from ${who}${total ? ` — ${total}` : ''}${idPart}`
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
