import * as React from 'npm:react@18.3.1'
import {
  Body, Container, Head, Heading, Hr, Html, Preview, Section, Text,
} from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

interface Item {
  name: string
  price: string
  quantity?: number
  duration?: string
}

interface Props {
  customerName?: string
  items?: Item[]
  total?: string
  currency?: string
  orderDate?: string
  renewalDate?: string | null
  billingMode?: 'payment' | 'subscription'
  serviceLocation?: string | null
}

const LOCATION_LABELS: Record<string, string> = {
  munich: 'Munich and surrounding area (in person)',
  online: 'Online (remote)',
}
const formatLocation = (loc?: string | null) =>
  loc ? (LOCATION_LABELS[loc] || loc) : null

const main = { backgroundColor: '#ffffff', fontFamily: 'Arial, sans-serif', color: '#1f2937' }
const container = { maxWidth: '640px', margin: '0 auto', padding: '32px 24px' }
const header = { textAlign: 'center' as const, borderBottom: '3px solid #f97316', paddingBottom: '16px', marginBottom: '24px' }
const brand = { color: '#f97316', margin: 0, fontSize: '28px', letterSpacing: '2px' }
const tagline = { color: '#6b7280', margin: '4px 0 0', fontSize: '13px' }
const h2 = { fontSize: '20px', margin: '0 0 8px' }
const muted = { color: '#6b7280', fontSize: '14px', margin: 0 }
const rowStyle = { padding: '12px 0', borderBottom: '1px solid #e5e7eb', fontSize: '14px' }
const totalRow = { padding: '16px 0', fontWeight: 700, fontSize: '18px', color: '#f97316', textAlign: 'right' as const }
const noteBox = { background: '#f9fafb', borderRadius: '8px', padding: '16px', marginTop: '24px', fontSize: '14px', color: '#374151' }
const actionBox = { background: '#fff7ed', border: '1px solid #fed7aa', borderRadius: '8px', padding: '16px', marginTop: '16px', fontSize: '14px', color: '#9a3412' }
const footer = { color: '#9ca3af', fontSize: '12px', textAlign: 'center' as const, marginTop: '32px' }

const Email = ({
  customerName,
  items = [],
  total = '',
  orderDate,
  renewalDate,
  billingMode = 'payment',
  serviceLocation,
}: Props) => {
  const date = orderDate || new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
  const locationLabel = formatLocation(serviceLocation)
  return (
    <Html lang="en" dir="ltr">
      <Head />
      <Preview>Your Valorform receipt — {total}</Preview>
      <Body style={main}>
        <Container style={container}>
          <Section style={header}>
            <Heading style={brand}>VALORFORM</Heading>
            <Text style={tagline}>Built on Science. Driven by You.</Text>
          </Section>

          <Heading as="h2" style={h2}>Payment receipt</Heading>
          <Text style={muted}>{date}</Text>
          {customerName ? <Text style={{ marginTop: 16 }}>Hi {customerName}, thanks for your purchase.</Text>
            : <Text style={{ marginTop: 16 }}>Thanks for your purchase.</Text>}

          <Section style={{ marginTop: 16 }}>
            {items.map((it, i) => (
              <Section key={i} style={rowStyle}>
                <Text style={{ margin: 0, fontWeight: 600 }}>{it.name}</Text>
                {it.duration ? <Text style={{ margin: '4px 0 0', color: '#6b7280', fontSize: '13px' }}>{it.duration}</Text> : null}
                <Text style={{ margin: '4px 0 0' }}>
                  {(it.quantity || 1) > 1 ? `Qty ${it.quantity} • ` : ''}{it.price}
                </Text>
              </Section>
            ))}
          </Section>

          <Section style={totalRow}>Total: {total}</Section>

          {locationLabel ? (
            <Section style={noteBox}>
              <Text style={{ margin: 0 }}>
                <strong>Where you'll train:</strong> {locationLabel}
              </Text>
            </Section>
          ) : null}

          {billingMode === 'subscription' && renewalDate ? (
            <Section style={noteBox}>
              <Text style={{ margin: 0 }}>
                <strong>Next renewal:</strong> {new Date(renewalDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
              </Text>
              <Text style={{ margin: '6px 0 0', color: '#6b7280' }}>
                You can cancel anytime from your dashboard.
              </Text>
            </Section>
          ) : null}

          <Section style={actionBox}>
            <Text style={{ margin: 0, fontWeight: 700 }}>One quick step — please reply with:</Text>
            <Text style={{ margin: '8px 0 0' }}>
              1. Your <strong>phone number</strong> (so we can reach you fast)<br />
              2. The <strong>days and times you're available</strong> for your first session
            </Text>
            <Text style={{ margin: '8px 0 0', color: '#7c2d12' }}>
              Just reply to this email or write to <strong>startupidea2026@gmail.com</strong> and we'll lock in your slot.
            </Text>
          </Section>


          <Hr style={{ borderColor: '#e5e7eb', margin: '32px 0 12px' }} />
          <Text style={footer}>Valorform © {new Date().getFullYear()} • All rights reserved</Text>
        </Container>
      </Body>
    </Html>
  )
}

export const template = {
  component: Email,
  subject: 'Your Valorform receipt',
  displayName: 'Purchase receipt (client)',
  mandatory: true,
  previewData: {
    customerName: 'Alex',
    items: [{ name: 'VO2 Max Test', price: '€149.00', quantity: 1, duration: '1 session' }],
    total: '€149.00',
    billingMode: 'payment',
  },
} satisfies TemplateEntry

