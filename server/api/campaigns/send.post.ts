/**
 * POST /api/campaigns/send
 * Cria e agenda/dispara uma campanha de e-mail marketing
 */
import { createClient } from '@supabase/supabase-js'

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const body = await readBody(event)

  const { tenant_id, name, subject, body_html, body_text, from_name, from_email, scheduled_at, segment_filter } = body

  if (!tenant_id || !name || !subject) {
    throw createError({ statusCode: 400, message: 'Campos obrigatórios: tenant_id, name, subject' })
  }

  const supabase = createClient(
    config.public.supabaseUrl,
    config.supabaseServiceKey || config.public.supabaseKey
  )

  // Conta destinatários baseado no filtro de segmento
  let recipientCount = 0
  try {
    let q = supabase.from('contacts').select('id', { count: 'exact', head: true }).eq('tenant_id', tenant_id)
    if (segment_filter?.tags?.length) q = q.overlaps('tags', segment_filter.tags)
    const { count } = await q
    recipientCount = count || 0
  } catch (e) { /* non-critical */ }

  const status = scheduled_at ? 'scheduled' : 'draft'

  const { data, error } = await supabase
    .from('email_campaigns')
    .insert({
      tenant_id,
      name,
      subject,
      body_html: body_html || null,
      body_text: body_text || null,
      from_name: from_name || 'OmniCRM',
      from_email: from_email || 'noreply@omnicrm.app',
      status,
      scheduled_at: scheduled_at || null,
      recipient_count: recipientCount,
      segment_filter: segment_filter || {},
    })
    .select()
    .single()

  if (error) throw createError({ statusCode: 500, message: error.message })

  // Se não agendado, marca como enviado imediatamente (simulação)
  if (!scheduled_at) {
    await supabase
      .from('email_campaigns')
      .update({ status: 'sent', sent_at: new Date().toISOString() })
      .eq('id', data.id)
    data.status = 'sent'
    data.sent_at = new Date().toISOString()
  }

  return { ok: true, data }
})
