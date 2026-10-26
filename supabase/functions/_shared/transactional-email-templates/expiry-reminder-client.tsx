import * as React from 'npm:react@18.3.1'
import { Body, Container, Head, Heading, Html, Link, Preview, Section, Text } from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

interface Props {
  customerName?: string
  planName?: string
  expiresOn?: string
  renewUrl?: string
}

const main = { backgroundColor: '#ffffff', fontFamily: 'Arial, sans-serif', color: '#1f2937' }
const container = { maxWidth: '640px', margin: '0 auto', padding: '32px 24px' }
const header = { textAlign: 'center' as const, borderBottom: '3px solid #f97316', paddingBottom: '16px', marginBottom: '24px' }
const brand = { color: '#f97316', margin: 0, fontSize: '28px', letterSpacing: '2px' }
const btn = { display: 'inline-block', background: '#f97316', color: '#ffffff', padding: '14px 28px', borderRadius: '8px', textDecoration: 'none', fontWeight: 700 as const }

const Email = ({ customerName, planName = 'Your plan', expiresOn, renewUrl = 'https://valorform.com/view-plans' }: Props) => {
  const date = expiresOn
    ? new Date(expiresOn).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
    : 'in 7 days'
  return (
    <Html lang="en" dir="ltr">
      <Head />
      <Preview>{planName} expires on {date}</Preview>
      <Body style={main}>
        <Container style={container}>
          <Section style={header}>
            <Heading style={brand}>VALORFORM</Heading>
          </Section>
          <Heading as="h2" style={{ fontSize: '22px', margin: '0 0 12px' }}>Your plan expires soon</Heading>
          <Text>{customerName ? `Hi ${customerName},` : 'Hi there,'}</Text>
          <Text>
            A heads up — <strong>{planName}</strong> ends on <strong>{date}</strong>. To keep training without interruption, renew or pick a new plan before then.
          </Text>
          <Section style={{ textAlign: 'center', margin: '28px 0' }}>
            <Link href={renewUrl} style={btn}>Renew now</Link>
          </Section>
          <Text style={{ color: '#6b7280', fontSize: '13px' }}>
            ´Questions? Write to inquiry@valorform.com and we'll assist´.
          </Text>
        </Container>
      </Body>
    </Html>
  )
}

export const template = {
  component: Email,
  subject: (d: Record<string, unknown>) => `Your ${(d?.planName as string) || 'Valorform plan'} expires in 7 days`,
  displayName: 'Expiry reminder (client)',
  mandatory: true,
  previewData: { customerName: 'Alex', planName: 'Elite Athlete Pack 2', expiresOn: new Date(Date.now() + 7 * 86400000).toISOString() },
} satisfies TemplateEntry
