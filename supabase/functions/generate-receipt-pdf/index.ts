// generate-receipt-pdf
// Generates a dedicated branded "Thank-You Receipt" PDF for a purchase,
// uploads to the private 'invoices' bucket, and returns a 7-day signed URL to backend callers (the file itself to browser sessions).
// Distinct from generate-invoice-pdf: bigger "Thank You" hero, prominent
// purchase ID (6-char alphanumeric), client + admin contact info, no VAT/legal
// header — it's a customer-facing receipt rather than a formal invoice.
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
    if (!purchaseId) {
      return new Response(JSON.stringify({ error: 'purchase_id required' }),
        { status: 400, headers: { ...cors, 'Content-Type': 'application/json' } })
    }

    const { data: purchase, error } = await admin.from('purchases').select('*').eq('id', purchaseId).maybeSingle()
    if (error || !purchase) {
      return new Response(JSON.stringify({ error: 'Purchase not found' }),
        { status: 404, headers: { ...cors, 'Content-Type': 'application/json' } })
    }

    // Authorize: service_role | owner | admin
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

    const displayId: string = purchase.display_id || purchase.id.slice(0, 6).toUpperCase()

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

    const pdf = await PDFDocument.create()
    const page = pdf.addPage([595, 842])
    const font = await pdf.embedFont(StandardFonts.Helvetica)
    const fontBold = await pdf.embedFont(StandardFonts.HelveticaBold)
    const orange = rgb(0.976, 0.451, 0.086)
    const ink = rgb(0.04, 0.06, 0.08)
    const text = rgb(0.12, 0.16, 0.22)
    const muted = rgb(0.42, 0.45, 0.5)
    const white = rgb(1, 1, 1)

    // === HERO BLOCK (dark band) ===
    page.drawRectangle({ x: 0, y: 700, width: 595, height: 142, color: ink })
    page.drawRectangle({ x: 40, y: 822, width: 36, height: 4, color: orange })
    page.drawText('VALORFORM', { x: 40, y: 798, size: 24, font: fontBold, color: white })
    page.drawText('Built on Science · Driven by You', { x: 40, y: 782, size: 9, font, color: rgb(0.75, 0.78, 0.82) })
    page.drawText('Thank you for your purchase.', { x: 40, y: 744, size: 18, font: fontBold, color: white })
    page.drawText('Your training journey starts now.', { x: 40, y: 724, size: 11, font, color: rgb(0.75, 0.78, 0.82) })

    // Receipt ID badge (top right)
    page.drawText('RECEIPT', { x: 430, y: 798, size: 9, font: fontBold, color: rgb(0.75, 0.78, 0.82) })
    page.drawText(`#${displayId}`, { x: 430, y: 778, size: 22, font: fontBold, color: orange })

    // === META ROW ===
    let y = 670
    const issueDate = new Date(purchase.created_at || Date.now()).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })

    page.drawText('RECEIPT DATE', { x: 40, y, size: 8, font: fontBold, color: muted })
    page.drawText(issueDate, { x: 40, y: y - 14, size: 11, font, color: text })

    page.drawText('PURCHASE ID', { x: 220, y, size: 8, font: fontBold, color: muted })
    page.drawText(displayId, { x: 220, y: y - 14, size: 11, font: fontBold, color: text })

    page.drawText('STATUS', { x: 400, y, size: 8, font: fontBold, color: muted })
    page.drawText('PAID', { x: 400, y: y - 14, size: 11, font: fontBold, color: rgb(0.09, 0.64, 0.29) })

    // === BUYER ===
    y -= 50
    page.drawText('BUYER', { x: 40, y, size: 8, font: fontBold, color: muted })
    y -= 14
    if (purchase.customer_name) {
      page.drawText(String(purchase.customer_name).slice(0, 60), { x: 40, y, size: 11, font: fontBold, color: text })
      y -= 14
    }
    page.drawText(purchase.user_email || '', { x: 40, y, size: 11, font, color: text })
    if (purchase.customer_phone) {
      y -= 14
      page.drawText(`Phone: ${String(purchase.customer_phone).slice(0, 40)}`, { x: 40, y, size: 11, font, color: text })
    }

    // === ITEMS ===
    y -= 30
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
    page.drawText('TOTAL PAID', { x: 380, y, size: 12, font: fontBold, color: muted })
    page.drawText(fmtMoney(Number(purchase.amount_cents) || 0, purchase.currency),
      { x: 495, y, size: 16, font: fontBold, color: orange })

    if (purchase.billing_mode === 'subscription' && purchase.period_end) {
      y -= 28
      const renews = new Date(purchase.period_end).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
      page.drawText(`Subscription · Next renewal on ${renews}`, { x: 40, y, size: 10, font, color: muted })
    }

    // === FOOTER ===
    page.drawLine({ start: { x: 40, y: 90 }, end: { x: 555, y: 90 }, thickness: 0.5, color: rgb(0.85, 0.85, 0.87) })
    page.drawText('Thank you for trusting Valorform with your training.',
      { x: 40, y: 70, size: 10, font: fontBold, color: text })
    page.drawText('Questions? Write to inquiry@valorform.com',
      { x: 40, y: 56, size: 9, font, color: muted })
    page.drawText(`Quote receipt #${displayId} in any correspondence.`,
      { x: 40, y: 42, size: 9, font, color: muted })

    const bytes = await pdf.save()
    const fileName = `Receipt-${displayId}.pdf`
    const path = `${purchase.id}/receipts/${fileName}`

    const { error: upErr } = await admin.storage.from('invoices').upload(path, bytes, {
      contentType: 'application/pdf', upsert: true,
    })
    if (upErr) {
      return new Response(JSON.stringify({ error: 'Upload failed', detail: upErr.message }),
        { status: 500, headers: { ...cors, 'Content-Type': 'application/json' } })
    }

    if (purchase.receipt_pdf_path !== path) {
      await admin.from('purchases').update({ receipt_pdf_path: path }).eq('id', purchase.id)
    }

    if (!viaBackend) {
      return new Response(bytes, {
        headers: {
          ...cors,
          'Content-Type': 'application/pdf',
          'Content-Disposition': `attachment; filename="${fileName}"`,
          'Cache-Control': 'no-store',
        },
      })
    }

    const { data: signed, error: signErr } = await admin.storage.from('invoices').createSignedUrl(path, EMAIL_LINK_TTL)
    if (signErr || !signed) {
      return new Response(JSON.stringify({ error: 'Signing failed' }),
        { status: 500, headers: { ...cors, 'Content-Type': 'application/json' } })
    }

    return new Response(JSON.stringify({
      ok: true, display_id: displayId, path, url: signed.signedUrl, file_name: fileName,
    }), { headers: { ...cors, 'Content-Type': 'application/json' } })
  } catch (e) {
    console.error('generate-receipt-pdf error', e)
    return new Response(JSON.stringify({ error: String(e) }),
      { status: 500, headers: { ...cors, 'Content-Type': 'application/json' } })
  }
})
