// generate-invoice-pdf
// Generates a branded PDF invoice for a purchase, uploads to the private
// 'invoices' bucket, and returns a 7-day signed URL to backend callers (the file itself to browser sessions).
// Callable by:
//   - service_role (other edge functions, e.g. stripe-webhook)
//   - the owner of the purchase (matched on user_email = auth.user.email)
//   - admins (has_role 'admin')

import { PDFDocument, StandardFonts, rgb } from 'npm:pdf-lib@1.17.1'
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

// Links the backend puts into the customer's own emails stay valid for 7 days.
// A signed-in browser session (owner or admin) never receives a link: it gets
// the file itself in the response, so access is checked on every download and
// nothing keeps working after access is removed.
const EMAIL_LINK_TTL = 7 * 24 * 3600

function isServiceRole(req: Request): boolean {
  const token = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '')
  const expected = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || ''
  return !!token && !!expected && token === expected
}

function buildInvoiceNumber(id: string, createdAt: string): string {
  const d = new Date(createdAt)
  const ym = `${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, '0')}`
  return `INV-${ym}-${id.slice(0, 8).toUpperCase()}`
}

function fmtMoney(cents: number, currency: string): string {
  try {
    return new Intl.NumberFormat('en-GB', { style: 'currency', currency: currency.toUpperCase() }).format(cents / 100)
  } catch {
    return `${(cents / 100).toFixed(2)} ${currency.toUpperCase()}`
  }
}

Deno.serve(async (req) => {
  const cors = corsFor(req.headers.get('origin'))
  if (req.method === 'OPTIONS') return new Response(null, { headers: cors })

  const supabaseUrl = Deno.env.get('SUPABASE_URL')!
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY')!
  const admin = createClient(supabaseUrl, serviceKey)

  try {
    const body = await req.json().catch(() => ({}))
    const purchaseId: string | undefined = body.purchase_id
    const sessionId: string | undefined = body.stripe_session_id
    if (!purchaseId && !sessionId) {
      return new Response(JSON.stringify({ error: 'purchase_id or stripe_session_id required' }), {
        status: 400, headers: { ...cors, 'Content-Type': 'application/json' },
      })
    }

    // Load purchase
    const q = admin.from('purchases').select('*')
    const { data: purchase, error } = purchaseId
      ? await q.eq('id', purchaseId).maybeSingle()
      : await q.eq('stripe_session_id', sessionId!).maybeSingle()
    if (error || !purchase) {
      return new Response(JSON.stringify({ error: 'Purchase not found' }), {
        status: 404, headers: { ...cors, 'Content-Type': 'application/json' },
      })
    }

    // Authorize: service_role, owner, or admin
    const viaBackend = isServiceRole(req)
    if (!viaBackend) {
      const authHeader = req.headers.get('Authorization') || ''
      const userClient = createClient(supabaseUrl, anonKey, { global: { headers: { Authorization: authHeader } } })
      const { data: { user } } = await userClient.auth.getUser()
      if (!user) return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401, headers: { ...cors, 'Content-Type': 'application/json' } })

      const isOwner = (user.email || '').toLowerCase() === (purchase.user_email || '').toLowerCase()
      let isAdmin = false
      if (!isOwner) {
        const { data: role } = await userClient.rpc('has_role', { _user_id: user.id, _role: 'admin' })
        isAdmin = !!role
      }
      if (!isOwner && !isAdmin) {
        return new Response(JSON.stringify({ error: 'Forbidden' }), { status: 403, headers: { ...cors, 'Content-Type': 'application/json' } })
      }
    }

    // Build / reuse invoice number
    let invoiceNumber: string = purchase.invoice_number || buildInvoiceNumber(purchase.id, purchase.created_at || new Date().toISOString())

    // Parse items from metadata; fallback to plan_name
    type Line = { name: string; qty: number; unit_cents: number }
    let lines: Line[] = []
    try {
      const meta = (purchase.metadata || {}) as Record<string, unknown>
      const raw = JSON.parse((meta.items as string) || '[]') as Array<{ name?: string; qty?: number }>
      const totalCents = Number(purchase.amount_cents) || 0
      const totalQty = raw.reduce((s, r) => s + (Number(r.qty) || 1), 0) || 1
      const unit = Math.floor(totalCents / totalQty)
      lines = raw.map(r => ({ name: String(r.name || 'Item'), qty: Number(r.qty) || 1, unit_cents: unit }))
    } catch { /* ignore */ }
    if (lines.length === 0) {
      lines = [{ name: purchase.plan_name || `${purchase.category || 'Plan'} ${purchase.pack_type || ''} ${purchase.duration || ''}`.trim(), qty: 1, unit_cents: Number(purchase.amount_cents) || 0 }]
    }

    // ===== PDF =====
    const pdf = await PDFDocument.create()
    const page = pdf.addPage([595, 842]) // A4
    const font = await pdf.embedFont(StandardFonts.Helvetica)
    const fontBold = await pdf.embedFont(StandardFonts.HelveticaBold)
    const orange = rgb(0.976, 0.451, 0.086)
    const text = rgb(0.12, 0.16, 0.22)
    const muted = rgb(0.42, 0.45, 0.5)

    let y = 800
    page.drawText('VALORFORM', { x: 40, y, size: 22, font: fontBold, color: orange })
    page.drawText('Built on Science. Driven by You.', { x: 40, y: y - 16, size: 9, font, color: muted })

    page.drawText('INVOICE', { x: 440, y, size: 18, font: fontBold, color: text })
    page.drawText(`No. ${invoiceNumber}`, { x: 440, y: y - 18, size: 10, font, color: muted })

    y -= 50
    page.drawLine({ start: { x: 40, y }, end: { x: 555, y }, thickness: 1.5, color: orange })
    y -= 24

    // Bill to / meta
    page.drawText('BILLED TO', { x: 40, y, size: 9, font: fontBold, color: muted })
    page.drawText(purchase.user_email || '', { x: 40, y: y - 14, size: 11, font, color: text })

    const issueDate = new Date(purchase.created_at || Date.now()).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
    page.drawText('ISSUE DATE', { x: 360, y, size: 9, font: fontBold, color: muted })
    page.drawText(issueDate, { x: 360, y: y - 14, size: 11, font, color: text })

    page.drawText('STATUS', { x: 480, y, size: 9, font: fontBold, color: muted })
    page.drawText('PAID', { x: 480, y: y - 14, size: 11, font: fontBold, color: rgb(0.09, 0.64, 0.29) })

    y -= 50

    if (purchase.billing_mode === 'subscription' && purchase.period_end) {
      const renews = new Date(purchase.period_end).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
      page.drawText(`Subscription • Next renewal ${renews}`, { x: 40, y, size: 10, font, color: muted })
      y -= 18
    }

    // Items table
    y -= 6
    page.drawRectangle({ x: 40, y: y - 4, width: 515, height: 20, color: rgb(0.97, 0.97, 0.98) })
    page.drawText('DESCRIPTION', { x: 48, y, size: 9, font: fontBold, color: muted })
    page.drawText('QTY', { x: 360, y, size: 9, font: fontBold, color: muted })
    page.drawText('UNIT', { x: 410, y, size: 9, font: fontBold, color: muted })
    page.drawText('AMOUNT', { x: 495, y, size: 9, font: fontBold, color: muted })
    y -= 22

    for (const l of lines) {
      const lineTotal = l.unit_cents * l.qty
      page.drawText(l.name.slice(0, 60), { x: 48, y, size: 11, font, color: text })
      page.drawText(String(l.qty), { x: 360, y, size: 11, font, color: text })
      page.drawText(fmtMoney(l.unit_cents, purchase.currency), { x: 410, y, size: 11, font, color: text })
      page.drawText(fmtMoney(lineTotal, purchase.currency), { x: 495, y, size: 11, font, color: text })
      y -= 22
      page.drawLine({ start: { x: 40, y: y + 6 }, end: { x: 555, y: y + 6 }, thickness: 0.5, color: rgb(0.9, 0.9, 0.92) })
    }

    y -= 14
    page.drawText('TOTAL', { x: 410, y, size: 12, font: fontBold, color: muted })
    page.drawText(fmtMoney(Number(purchase.amount_cents) || 0, purchase.currency), { x: 495, y, size: 14, font: fontBold, color: orange })

    // Footer
    page.drawText('Valorform • Reply to inquiry@valorform.com for questions about this invoice.',
      { x: 40, y: 60, size: 9, font, color: muted })
    page.drawText('Thank you for training with us.', { x: 40, y: 46, size: 9, font, color: muted })

    const bytes = await pdf.save()

    // Upload
    const path = `${purchase.id}/${invoiceNumber}.pdf`
    const { error: upErr } = await admin.storage.from('invoices').upload(path, bytes, {
      contentType: 'application/pdf',
      upsert: true,
    })
    if (upErr) {
      console.error('Invoice upload failed', upErr)
      return new Response(JSON.stringify({ error: 'Upload failed', detail: upErr.message }), {
        status: 500, headers: { ...cors, 'Content-Type': 'application/json' },
      })
    }

    // Cache metadata
    if (!purchase.invoice_number || purchase.invoice_pdf_path !== path) {
      await admin.from('purchases').update({ invoice_number: invoiceNumber, invoice_pdf_path: path }).eq('id', purchase.id)
    }

    // Signed URL
    if (!viaBackend) {
      return new Response(bytes, {
        headers: {
          ...cors,
          'Content-Type': 'application/pdf',
          'Content-Disposition': `attachment; filename="${invoiceNumber}.pdf"`,
          'Cache-Control': 'no-store',
        },
      })
    }

    const { data: signed, error: signErr } = await admin.storage.from('invoices').createSignedUrl(path, EMAIL_LINK_TTL)
    if (signErr || !signed) {
      return new Response(JSON.stringify({ error: 'Signing failed' }), {
        status: 500, headers: { ...cors, 'Content-Type': 'application/json' },
      })
    }

    return new Response(JSON.stringify({
      ok: true,
      invoice_number: invoiceNumber,
      path,
      url: signed.signedUrl,
      file_name: `${invoiceNumber}.pdf`,
    }), { headers: { ...cors, 'Content-Type': 'application/json' } })
  } catch (e) {
    console.error('generate-invoice-pdf error', e)
    return new Response(JSON.stringify({ error: String(e) }), {
      status: 500, headers: { ...cors, 'Content-Type': 'application/json' },
    })
  }
})
