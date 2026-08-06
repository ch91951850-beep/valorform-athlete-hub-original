import * as React from 'npm:react@18.3.1'
import { Body, Container, Head, Heading, Html, Link, Preview, Section, Text } from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

interface Props {
  customerEmail?: string
  customerName?: string | null
  planName?: string
  expiresOn?: string
}

const main = { backgroundColor: '#ffffff', fontFamily: 'Arial, sans-serif', color: '#111827' }
const container = { maxWidth: '640px', margin: '0 auto', padding: '32px 24px' }
const header = { textAlign: 'center' as const, borderBottom: '3px solid #f97316', paddingBottom: '16px', marginBottom: '24px' }
const brand = { color: '#f97316', margin: 0, fontSize: '24px', letterSpacing: '2px' }
const label = { color: '#6b7280', fontSize: '12px', margin: '12px 0 2px', textTransform: 'uppercase' as const, letterSpacing: '0.5px' }
const value = { margin: 0, fontSize: '15px', fontWeight: 600 as const }
const cta = { color: '#f97316', fontWeight: 600 as const }

const Email = ({ customerEmail = '', customerName, planName = 'Plan', expiresOn }: Props) => {
  const date = expiresOn ? new Date(expiresOn).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : '—'
  return (
    <Html lang="en" dir="ltr">
      <Head />
      <Preview>{customerEmail} — {planName} expires {date}</Preview>
      <Body style={main}>
        <Container style={container}>
          <Section style={header}>
            <Heading style={brand}>VALORFORM • Expiry in 7 days</Heading>
          </Section>
          <Text style={label}>Client</Text>
          <Text style={value}>{customerName || '—'}</Text>
          <Text style={label}>Email</Text>
          <Text style={value}><Link href={`mailto:${customerEmail}`} style={cta}>{customerEmail}</Link></Text>
          <Text style={label}>Plan</Text>
          <Text style={value}>{planName}</Text>
          <Text style={label}>Expires on</Text>
          <Text style={value}>{date}</Text>
          <Text style={{ marginTop: 18, color: '#6b7280', fontSize: '13px' }}>
            The client has also been notified. Reply or reach out to discuss renewal options.
          </Text>
        </Container>
      </Body>
    </Html>
  )
}

export const template = {
  component: Email,
  subject: (d: Record<string, unknown>) => `Expiry in 7d: ${(d?.customerEmail as string) || 'client'} — ${(d?.planName as string) || ''}`.trim(),
  displayName: 'Expiry reminder (admin)',
  mandatory: true,
  to: 'plan-expiry@valorform.com',
  previewData: { customerEmail: 'client@example.com', customerName: 'Alex', planName: 'Elite Pack 2', expiresOn: new Date(Date.now() + 7 * 86400000).toISOString() },
} satisfies TemplateEntry
