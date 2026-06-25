// alert-email-failures
// Cron-driven: scans email_send_log for recent failed/bounced/complained
// deliveries (last 30 min), emails an aggregated alert to startupidea2026@gmail.com,
// and records each alerted message_id in email_failure_alerts so the same
// failure isn't re-alerted on every cron tick.

import { createClient } from 'npm:@supabase/supabase-js@2'

const ADMIN_EMAIL = 'startupidea2026@gmail.com'
const FAILURE_STATUSES = ['dlq', 'bounced', 'complained', 'failed']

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

  const since = new Date(Date.now() - 30 * 60 * 1000).toISOString()

  const { data: rows, error } = await admin
    .from('email_send_log')
    .select('message_id, template_name, recipient_email, status, error_message, created_at')
    .in('status', FAILURE_STATUSES)
    .gte('created_at', since)
    .order('created_at', { ascending: false })
    .limit(200)

  if (error) {
    return new Response(JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...cors, 'Content-Type': 'application/json' } })
  }
  if (!rows || rows.length === 0) {
    return new Response(JSON.stringify({ alerted: 0, message: 'no failures' }),
      { headers: { ...cors, 'Content-Type': 'application/json' } })
  }

  // Dedupe by message_id (keep latest row per id) and skip already-alerted ones
  const latest = new Map<string, typeof rows[number]>()
  for (const r of rows) {
    if (!r.message_id) continue
    if (!latest.has(r.message_id)) latest.set(r.message_id, r)
  }
  const ids = [...latest.keys()]
  if (ids.length === 0) {
    return new Response(JSON.stringify({ alerted: 0 }), { headers: { ...cors, 'Content-Type': 'application/json' } })
  }

  const { data: already } = await admin
    .from('email_failure_alerts')
    .select('message_id')
    .in('message_id', ids)
  const alertedSet = new Set((already || []).map(r => r.message_id))

  const toAlert = [...latest.values()].filter(r => !alertedSet.has(r.message_id!))
  if (toAlert.length === 0) {
    return new Response(JSON.stringify({ alerted: 0, message: 'all already alerted' }),
      { headers: { ...cors, 'Content-Type': 'application/json' } })
  }

  // Persist first so concurrent ticks don't double-send
  const insertRows = toAlert.map(r => ({
    message_id: r.message_id!,
    template_name: r.template_name,
    recipient_email: r.recipient_email,
    status: r.status,
    error_message: r.error_message,
  }))
  const { error: insErr } = await admin.from('email_failure_alerts').insert(insertRows)
  if (insErr) {
    console.error('Could not record alerts', insErr)
  }

  // Send aggregated alert
  await admin.functions.invoke('send-transactional-email', {
    body: {
      templateName: 'email-delivery-alert',
      recipientEmail: ADMIN_EMAIL,
      idempotencyKey: `alert-${Math.floor(Date.now() / 60000)}`,
      templateData: {
        failures: toAlert.map(r => ({
          template_name: r.template_name,
          recipient_email: r.recipient_email,
          status: r.status,
          error_message: r.error_message,
          created_at: r.created_at,
          message_id: r.message_id,
        })),
        dashboardUrl: 'https://valorform.com/admin/email-health',
      },
    },
  })

  return new Response(JSON.stringify({ alerted: toAlert.length }),
    { headers: { ...cors, 'Content-Type': 'application/json' } })
})
