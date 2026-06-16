import * as React from 'npm:react@18.3.1'
import { Body, Container, Head, Heading, Html, Link, Preview, Section, Text, Hr } from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

interface StepResult {
  label: string
  priceId: string
  ok: boolean
  detail: string
  historyPreserved: boolean
  appliesAtPeriodEnd: boolean
  newInvoiceCreated: boolean
}
interface Props {
  subscriptionId?: string
  originalPriceId?: string
  restored?: boolean
  steps?: StepResult[]
  dashboardUrl?: string
}

const main = { backgroundColor: '#ffffff', fontFamily: 'Arial, sans-serif', color: '#111827' }
const container = { maxWidth: '680px', margin: '0 auto', padding: '32px 24px' }
const header = { textAlign: 'center' as const, borderBottom: '3px solid #dc2626', paddingBottom: '16px', marginBottom: '24px' }
const brand = { color: '#dc2626', margin: 0, fontSize: '22px', letterSpacing: '1px' }
const card = { padding: '12px 14px', border: '1px solid #fecaca', borderRadius: '8px', margin: '8px 0', background: '#fef2f2', fontSize: '13px' }
const label = { color: '#7f1d1d', fontSize: '11px', margin: '4px 0 0', textTransform: 'uppercase' as const, letterSpacing: '0.5px' }
const value = { margin: 0, fontSize: '14px', fontWeight: 600 as const }
const cta = { color: '#f97316', fontWeight: 700 as const }

const Email = ({ subscriptionId = '', originalPriceId = '', restored = false, steps = [], dashboardUrl = 'https://valorform.com/admin' }: Props) => {
  const failed = steps.filter(s => !s.ok)
  return (
    <Html lang="en" dir="ltr">
      <Head />
      <Preview>Plan-switch smoke test FAILED ({failed.length} of {steps.length} steps)</Preview>
      <Body style={main}>
        <Container style={container}>
          <Section style={header}>
            <Heading style={brand}>VALORFORM • Plan-switch test failed</Heading>
          </Section>
          <Text>
            The 1 ↔ 2 ↔ 3-month plan-switch smoke test failed.{' '}
            <b>{failed.length}</b> of <b>{steps.length}</b> steps did not meet the contract
            (preserve billing history + apply at next renewal).
          </Text>
          <Section style={card}>
            <Text style={label}>Subscription</Text>
            <Text style={{ ...value, fontFamily: 'monospace' }}>{subscriptionId}</Text>
            <Text style={label}>Original price</Text>
            <Text style={{ ...value, fontFamily: 'monospace' }}>{originalPriceId}</Text>
            <Text style={label}>Restored to original</Text>
            <Text style={{ ...value, color: restored ? '#15803d' : '#b91c1c' }}>
              {restored ? 'Yes' : 'NO — restore manually'}
            </Text>
          </Section>
          {failed.map((s, i) => (
            <Section key={i} style={card}>
              <Text style={label}>Step</Text>
              <Text style={value}>{s.label}</Text>
              <Text style={label}>Target price</Text>
              <Text style={{ ...value, fontFamily: 'monospace', fontSize: '12px' }}>{s.priceId}</Text>
              <Text style={label}>Assertions</Text>
              <Text style={{ ...value, fontWeight: 400, fontFamily: 'monospace', fontSize: '12px' }}>
                historyPreserved={String(s.historyPreserved)} · appliesAtPeriodEnd={String(s.appliesAtPeriodEnd)} · newInvoiceCreated={String(s.newInvoiceCreated)}
              </Text>
              <Text style={label}>Detail</Text>
              <Text style={{ ...value, fontWeight: 400, fontSize: '12px' }}>{s.detail}</Text>
            </Section>
          ))}
          <Hr style={{ borderColor: '#e5e7eb', margin: '20px 0 12px' }} />
          <Text>
            Inspect full history: <Link href={dashboardUrl} style={cta}>Admin Dashboard</Link>
          </Text>
        </Container>
      </Body>
    </Html>
  )
}

export const template = {
  component: Email,
  subject: (d: Record<string, unknown>) => {
    const failed = Array.isArray(d?.steps) ? (d.steps as { ok: boolean }[]).filter(s => !s.ok).length : 0
    return `[Valorform] Plan-switch smoke test failed (${failed} step${failed === 1 ? '' : 's'})`
  },
  displayName: 'Plan-switch failure alert (admin)',
  mandatory: true,
  to: 'startupidea2026@gmail.com',
  previewData: {
    subscriptionId: 'sub_xxx',
    originalPriceId: 'price_xxx',
    restored: true,
    steps: [{
      label: '2-Pack 3mo', priceId: 'price_yyy', ok: false,
      historyPreserved: true, appliesAtPeriodEnd: false, newInvoiceCreated: true,
      detail: 'Switch created an immediate invoice — should apply at next renewal.',
    }],
  },
} satisfies TemplateEntry
