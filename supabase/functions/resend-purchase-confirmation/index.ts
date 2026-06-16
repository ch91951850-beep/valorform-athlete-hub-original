// resend-purchase-confirmation
// Re-sends the branded purchase receipt (client + admin) for an existing purchase.
// Callable by the purchase owner or by an admin. Rate-limited to once per
// purchase per 5 minutes via purchases.last_receipt_resent_at.

import { createClient } from 'npm:@supabase/supabase-js@2'

const ALLOWED_ORIGINS = [
  'https://valorform.com',
  'https://www.valorform.com',
  'https://valorform-athlete-hub.lovable.app',
  'http://localhost:5173',
  'http://localhost:3000',
]
const corsFor = (origin: string | null) => ({
  'Access-Control-Allow-Origin':
    origin && (ALLOWED_ORIGINS.includes(origin) || origin.endsWith('.lovableproject.com') || origin.endsWith('.lovable.app'))
      ? origin
      : ALLOWED_ORIGINS[0],
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
})

const RATE_LIMIT_MS = 5 * 60 * 1000
const ADMIN_EMAIL = 'startupidea2026@gmail.com'

function fmtMoney(cents: number, currency: string) {
  try { return new Intl.NumberFormat('en-GB', { style: 'currency', currency: currency.toUpperCase() }).format(cents / 100) }
  catch { return `${(cents / 100).toFixed(2)} ${currency.toUpperCase()}` }
}

Deno.serve(async (req) => {
  const cors = corsFor(req.headers.get('origin'))
  if (req.method === 'OPTIONS') return new Response(null, { headers: cors })

  const supabaseUrl = Deno.env.get('SUPABASE_URL')!
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY')!

  try {
    const body = await req.json().catch(() => ({}))
    const purchaseId: string | undefined = body.purchase_id
    const sessionId: string | undefined = body.stripe_session_id
    if (!purchaseId && !sessionId) {
      return new Response(JSON.stringify({ error: 'purchase_id or stripe_session_id required' }),
        { status: 400, headers: { ...cors, 'Content-Type': 'application/json' } })
    }

    const authHeader = req.headers.get('Authorization') || ''
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Authorization required' }),
        { status: 401, headers: { ...cors, 'Content-Type': 'application/json' } })
    }

    const userClient = createClient(supabaseUrl, anonKey, { global: { headers: { Authorization: authHeader } } })
    const { data: { user } } = await userClient.auth.getUser()
    if (!user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { ...cors, 'Content-Type': 'application/json' } })
    }

    const admin = createClient(supabaseUrl, serviceKey)
    const q = admin.from('purchases').select('*')
    const { data: purchase, error } = purchaseId
      ? await q.eq('id', purchaseId).maybeSingle()
      : await q.eq('stripe_session_id', sessionId!).maybeSingle()
    if (error || !purchase) {
      return new Response(JSON.stringify({ error: 'Purchase not found' }),
        { status: 404, headers: { ...cors, 'Content-Type': 'application/json' } })
    }

    const isOwner = (user.email || '').toLowerCase() === (purchase.user_email || '').toLowerCase()
    const { data: roleRow } = await admin.from('user_roles').select('role').eq('user_id', user.id).eq('role', 'admin').maybeSingle()
    const isAdmin = !!roleRow
    if (!isOwner && !isAdmin) {
      return new Response(JSON.stringify({ error: 'Forbidden' }),
        { status: 403, headers: { ...cors, 'Content-Type': 'application/json' } })
    }

    // Rate limit
    if (purchase.last_receipt_resent_at && Date.now() - new Date(purchase.last_receipt_resent_at).getTime() < RATE_LIMIT_MS) {
      const waitSec = Math.ceil((RATE_LIMIT_MS - (Date.now() - new Date(purchase.last_receipt_resent_at).getTime())) / 1000)
      return new Response(JSON.stringify({ error: 'rate_limited', retryAfterSeconds: waitSec }),
        { status: 429, headers: { ...cors, 'Content-Type': 'application/json' } })
    }

    // 1) Generate/refresh invoice PDF (signed URL)
    let invoiceUrl: string | null = null
    try {
      const { data: inv } = await admin.functions.invoke('generate-invoice-pdf', {
        body: { purchase_id: purchase.id },
      })
      invoiceUrl = (inv as { url?: string } | null)?.url || null
    } catch (e) {
      console.error('Invoice generation failed', e)
    }

    // 2) Rebuild items
    type Item = { name: string; price: string; quantity: number; duration?: string }
    let items: Item[] = []
    try {
      const meta = (purchase.metadata || {}) as Record<string, unknown>
      const raw = JSON.parse((meta.items as string) || '[]') as Array<{ name?: string; qty?: number }>
      items = raw.map(r => ({
        name: String(r.name || 'Item'),
        price: fmtMoney(Number(purchase.amount_cents) || 0, purchase.currency),
        quantity: Number(r.qty) || 1,
      }))
    } catch { /* ignore */ }
    if (items.length === 0) {
      items = [{ name: purchase.plan_name || 'Plan', price: fmtMoney(Number(purchase.amount_cents) || 0, purchase.currency), quantity: 1, duration: purchase.duration || undefined }]
    }

    const total = fmtMoney(Number(purchase.amount_cents) || 0, purchase.currency)
    const isRenewal = false // resend is for the original purchase
    const clientTemplate = isRenewal ? 'subscription-renewal-client' : 'purchase-receipt-client'
    const adminTemplate = isRenewal ? 'subscription-renewal-admin' : 'purchase-receipt-admin'

    const baseData = {
      customerName: undefined,
      items,
      total,
      currency: purchase.currency,
      billingMode: purchase.billing_mode,
      renewalDate: purchase.billing_mode === 'subscription' ? purchase.period_end : null,
      serviceLocation: (purchase.metadata as Record<string, unknown> | null)?.service_location || null,
      invoiceUrl,
    }

    const resendIdem = `resend-${purchase.id}-${Math.floor(Date.now() / 60000)}`

    await admin.functions.invoke('send-transactional-email', {
      body: {
        templateName: clientTemplate,
        recipientEmail: purchase.user_email,
        idempotencyKey: `${resendIdem}-client`,
        templateData: baseData,
      },
    })

    await admin.functions.invoke('send-transactional-email', {
      body: {
        templateName: adminTemplate,
        recipientEmail: ADMIN_EMAIL,
        idempotencyKey: `${resendIdem}-admin`,
        templateData: { ...baseData, customerEmail: purchase.user_email, stripeSessionId: purchase.stripe_session_id },
      },
    })

    await admin.from('purchases').update({ last_receipt_resent_at: new Date().toISOString() }).eq('id', purchase.id)

    return new Response(JSON.stringify({ ok: true, invoiceUrl }),
      { headers: { ...cors, 'Content-Type': 'application/json' } })
  } catch (e) {
    console.error('resend-purchase-confirmation error', e)
    return new Response(JSON.stringify({ error: String(e) }),
      { status: 500, headers: { ...cors, 'Content-Type': 'application/json' } })
  }
})
