/**
 * POST /api/webhook/receive
 * Receives webhooks from Facebook, Instagram, Google Business
 * Validates tenant and saves interactions to Supabase
 */
import { createClient } from '@supabase/supabase-js'

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const body = await readBody(event)
  const query = getQuery(event)

  // Supabase admin client (bypasses RLS)
  const supabase = createClient(
    config.public.supabaseUrl,
    config.supabaseServiceKey || config.public.supabaseKey
  )

  try {
    // Facebook/Instagram webhook verification
    if (event.method === 'GET') {
      const mode = query['hub.mode']
      const token = query['hub.verify_token']
      const challenge = query['hub.challenge']

      if (mode === 'subscribe' && token === config.webhookSecret) {
        return challenge
      }
      throw createError({ statusCode: 403, message: 'Forbidden' })
    }

    const { object, entry } = body

    // Process Facebook/Instagram events
    if (object === 'page' || object === 'instagram') {
      for (const pageEntry of (entry || [])) {
        const pageId = pageEntry.id
        const channel = object === 'instagram' ? 'instagram' : 'facebook'

        // Find integration by page_id
        const { data: integration } = await supabase
          .from('integrations')
          .select('id, tenant_id')
          .eq('page_id', pageId)
          .eq('channel', channel)
          .eq('is_active', true)
          .single()

        if (!integration) continue

        const tenantId = integration.tenant_id

        // Process messaging events
        for (const messagingEvent of (pageEntry.messaging || [])) {
          if (!messagingEvent.message) continue

          const senderId = messagingEvent.sender?.id
          const messageText = messagingEvent.message?.text || ''
          const messageId = messagingEvent.message?.mid

          // Upsert contact
          const { data: contact } = await supabase
            .from('contacts')
            .upsert({
              tenant_id: tenantId,
              external_id: senderId,
              source: channel,
              name: `${channel} User ${senderId?.slice(-4)}`,
            }, { onConflict: 'tenant_id,external_id' })
            .select()
            .single()

          // Find or create conversation
          let { data: conversation } = await supabase
            .from('conversations')
            .select('id')
            .eq('tenant_id', tenantId)
            .eq('channel', channel)
            .eq('external_id', senderId)
            .eq('status', 'open')
            .single()

          if (!conversation) {
            const { data: newConv } = await supabase
              .from('conversations')
              .insert({
                tenant_id: tenantId,
                integration_id: integration.id,
                contact_id: contact?.id,
                channel,
                external_id: senderId,
                status: 'open',
                last_message_at: new Date().toISOString(),
              })
              .select()
              .single()
            conversation = newConv
          }

          if (!conversation) continue

          // Save interaction
          await supabase.from('interactions').insert({
            tenant_id: tenantId,
            conversation_id: conversation.id,
            integration_id: integration.id,
            contact_id: contact?.id,
            channel,
            direction: 'inbound',
            content: messageText,
            external_id: messageId,
            sender_name: contact?.name,
            is_read: false,
          })

          // Update conversation
          await supabase
            .from('conversations')
            .update({
              last_message_at: new Date().toISOString(),
              unread_count: supabase.rpc('increment', { row_id: conversation.id }),
            })
            .eq('id', conversation.id)
        }

        // Process comment events (Instagram/Facebook)
        for (const change of (pageEntry.changes || [])) {
          if (change.field !== 'feed' && change.field !== 'comments') continue
          const value = change.value
          if (!value?.message) continue

          const { data: contact } = await supabase
            .from('contacts')
            .upsert({
              tenant_id: tenantId,
              external_id: value.from?.id,
              source: channel,
              name: value.from?.name || `${channel} User`,
            }, { onConflict: 'tenant_id,external_id' })
            .select()
            .single()

          const { data: conversation } = await supabase
            .from('conversations')
            .insert({
              tenant_id: tenantId,
              integration_id: integration.id,
              contact_id: contact?.id,
              channel,
              external_id: value.post_id || value.comment_id,
              subject: `Comentário: ${value.message?.slice(0, 50)}`,
              status: 'open',
              last_message_at: new Date().toISOString(),
            })
            .select()
            .single()

          if (conversation) {
            await supabase.from('interactions').insert({
              tenant_id: tenantId,
              conversation_id: conversation.id,
              integration_id: integration.id,
              contact_id: contact?.id,
              channel,
              direction: 'inbound',
              content: value.message,
              external_id: value.comment_id,
              sender_name: value.from?.name,
              is_read: false,
            })
          }
        }
      }
    }

    // Google Business webhook
    if (body.type === 'GOOGLE_BUSINESS_MESSAGE') {
      const { tenantId, locationId, message } = body

      const { data: integration } = await supabase
        .from('integrations')
        .select('id, tenant_id')
        .eq('page_id', locationId)
        .eq('channel', 'google_business')
        .single()

      if (integration) {
        await supabase.from('interactions').insert({
          tenant_id: integration.tenant_id,
          integration_id: integration.id,
          channel: 'google_business',
          direction: 'inbound',
          content: message.text,
          external_id: message.id,
          sender_name: message.author,
          is_read: false,
        })
      }
    }

    return { ok: true, received: true }
  } catch (err: any) {
    console.error('[Webhook] Error:', err)
    throw createError({ statusCode: 500, message: err.message })
  }
})
