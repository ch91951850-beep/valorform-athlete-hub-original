// send-expiration-reminders
// Cron-driven: finds expiration_reminders due now, sends T-7 reminder
// to both the customer and the admin (expiration-reminders@valorform.com), then
// marks the row sent.

import { createClient } from 'npm:@supabase/supabase-js@2'

const ADMIN_EMAIL = 'expiration-reminders@valorform.com'
const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: cors })

  const expected = Deno.env.get('CRON_SECRET')
  const provided = req.headers.get('x-cron-secret')
  if (!expected || provided !== expected) {
    return new Response(JSON.stringify({ error: 'unauthorized' }),
      { status: 401, headers: { ...cors, 'Content-Type': 'application/json' } })
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL')!
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  const admin = createClient(supabaseUrl, serviceKey)

  const { data: due, error } = await admin
    .from('expiration_reminders')
    .select('id, purchase_id, user_email, send_at, sent_at, purchases:purchase_id(plan_name, period_end, user_email)')
    .lte('send_at', new Date().toISOString())
    .is('sent_at', null)
    .limit(50)

  if (error) {
    return new Response(JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...cors, 'Content-Type': 'application/json' } })
  }

  const results: unknown[] = []
  for (const row of due || []) {
    const purchase = (row as { purchases?: { plan_name?: string; period_end?: string; user_email?: string } }).purchases
    const customerEmail = row.user_email || purchase?.user_email
    if (!customerEmail) continue
    const planName = purchase?.plan_name || 'Your Valorform plan'
    const expiresOn = purchase?.period_end || row.send_at

    try {
      // Client
      await admin.functions.invoke('send-transactional-email', {
        body: {
          templateName: 'expiry-reminder-client',
          recipientEmail: customerEmail,
          idempotencyKey: `expiry-client-${row.id}`,
          templateData: { planName, expiresOn, renewUrl: 'https://valorform.com/view-plans' },
        },
      })
      // Admin
      await admin.functions.invoke('send-transactional-email', {
        body: {
          templateName: 'expiry-reminder-admin',
          recipientEmail: ADMIN_EMAIL,
          idempotencyKey: `expiry-admin-${row.id}`,
          templateData: { customerEmail, planName, expiresOn },
        },
      })

      await admin.from('expiration_reminders').update({ sent_at: new Date().toISOString() }).eq('id', row.id)
      results.push({ id: row.id, ok: true })
    } catch (e) {
      console.error('Expiry reminder failed', { id: row.id, err: String(e) })
      results.push({ id: row.id, ok: false, error: String(e) })
    }
  }

  return new Response(JSON.stringify({ processed: results.length, results }),
    { headers: { ...cors, 'Content-Type': 'application/json' } })
})
