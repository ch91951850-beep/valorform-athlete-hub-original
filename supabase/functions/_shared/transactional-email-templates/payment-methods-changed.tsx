import * as React from 'npm:react@18.3.1'
import {
  Body, Container, Head, Heading, Hr, Html, Link, Preview, Section, Text,
} from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

interface Change {
  method: string
  before: 'enabled' | 'disabled' | 'unknown'
  after: 'enabled' | 'disabled' | 'unknown'
}

interface Props {
  mode?: string
  changes?: Change[]
  allEnabled?: string[]
  allDisabled?: string[]
  detectedAt?: string
  dashboardUrl?: string
}

const C = {
  ink: '#0B0F14', fg: '#111827', muted: '#6B7280', rule: '#E5E7EB',
  accent: '#F97316', danger: '#B91C1C', success: '#16A34A',
}
const main = { backgroundColor: '#FFFFFF', fontFamily: 'Helvetica, Arial, sans-serif', color: C.fg, margin: 0 }
const wrap = { maxWidth: '640px', margin: '0 auto' }
const hero = { background: C.ink, padding: '28px 32px' }
const bar = { width: '36px', height: '4px', background: C.accent, marginBottom: '14px', display: 'block' as const }
const brand = { color: '#fff', margin: 0, fontSize: '14px', letterSpacing: '4px', fontWeight: 700 as const }
const heroTitle = { color: '#fff', margin: '10px 0 0', fontSize: '20px', fontWeight: 700 as const }
const heroSub = { color: '#9CA3AF', margin: '4px 0 0', fontSize: '12px' }
const sec = { padding: '20px 32px 0' }
const label = { fontSize: '10px', letterSpacing: '1.5px', textTransform: 'uppercase' as const, color: C.muted, margin: '14px 0 4px' }
const row = { padding: '10px 0', borderBottom: `1px solid ${C.rule}` }
const linkStyle = { color: C.accent, fontWeight: 700 as const, textDecoration: 'none' }
const footer = { padding: '24px 32px 28px', textAlign: 'center' as const, color: C.muted, fontSize: '11px' }

const dot = (status: string) => ({
  display: 'inline-block', width: '8px', height: '8px', borderRadius: '50%',
  background: status === 'enabled' ? C.success : status === 'disabled' ? C.danger : '#9CA3AF',
  marginRight: '6px',
})

const Email = ({ mode = 'live', changes = [], allEnabled = [], allDisabled = [], detectedAt, dashboardUrl = 'https://valorform.com/admin' }: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>{changes.length} Stripe payment method change(s) detected in {mode}</Preview>
    <Body style={main}>
      <Container style={wrap}>
        <Section style={hero}>
          <span style={bar} />
          <Heading style={brand}>VALORFORM · STRIPE ALERT</Heading>
          <Text style={heroTitle}>Payment methods changed in Stripe ({mode})</Text>
          <Text style={heroSub}>Detected immediately via Stripe webhook — no need to wait for the daily cron.</Text>
        </Section>

        <Section style={sec}>
          <Text style={label}>Changes</Text>
          {changes.length === 0 ? (
            <Text style={{ margin: 0, color: C.muted }}>No specific method-level changes detected (configuration metadata updated).</Text>
          ) : changes.map((c, i) => (
            <Section key={i} style={row}>
              <Text style={{ margin: 0, fontWeight: 600 }}>
                <span style={dot(c.after)} />{c.method}
              </Text>
              <Text style={{ margin: '4px 0 0', fontSize: '12px', color: C.muted }}>
                {c.before} → <strong style={{ color: c.after === 'disabled' ? C.danger : C.success }}>{c.after}</strong>
              </Text>
            </Section>
          ))}
        </Section>

        <Section style={sec}>
          <Text style={label}>Current status</Text>
          <Text style={{ margin: 0, fontSize: '13px' }}>
            <strong style={{ color: C.success }}>Enabled:</strong> {allEnabled.join(', ') || '—'}
          </Text>
          <Text style={{ margin: '6px 0 0', fontSize: '13px' }}>
            <strong style={{ color: C.danger }}>Disabled:</strong> {allDisabled.join(', ') || '—'}
          </Text>
          {detectedAt && (
            <Text style={{ margin: '12px 0 0', fontSize: '11px', color: C.muted }}>
              Detected at {new Date(detectedAt).toLocaleString('en-GB')}
            </Text>
          )}
        </Section>

        <Hr style={{ borderColor: C.rule, margin: '24px 32px 0' }} />
        <Section style={footer}>
          <Text style={{ margin: 0 }}>
            Review in <Link href={dashboardUrl} style={linkStyle}>Admin → Billing</Link> or in your Stripe Dashboard.
          </Text>
        </Section>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: Email,
  subject: (d: Record<string, unknown>) => {
    const arr = Array.isArray(d?.changes) ? (d.changes as unknown[]) : []
    return `[Valorform] Stripe payment methods changed (${arr.length} change${arr.length === 1 ? '' : 's'}) in ${d?.mode || 'live'}`
  },
  displayName: 'Payment methods changed (immediate)',
  mandatory: true,
  to: 'startupidea2026@gmail.com',
  previewData: {
    mode: 'live',
    changes: [{ method: 'PayPal', before: 'disabled', after: 'enabled' }],
    allEnabled: ['Card', 'Apple Pay', 'Google Pay', 'Link', 'PayPal'],
    allDisabled: [],
    detectedAt: new Date().toISOString(),
  },
} satisfies TemplateEntry
