/**
 * POST /api/messages/send
 * Sends a message through the appropriate channel
 * Saves outbound interaction to Supabase
 */
import { createClient } from '@supabase/supabase-js'

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const body = await readBody(event)

  const { tenant_id, conversation_id, content } = body

  if (!tenant_id || !conversation_id || !content) {
    throw createError({ statusCode: 400, message: 'Missing required fields: tenant_id, conversation_id, content' })
  }

  const supabase = createClient(
    config.public.supabaseUrl,
    config.supabaseServiceKey || config.public.supabaseKey
  )

  try {
    // Fetch conversation with integration details
    const { data: conversation, error: convError } = await supabase
      .from('conversations')
      .select('*, integrations(*)')
      .eq('id', conversation_id)
      .eq('tenant_id', tenant_id)
      .single()

    if (convError || !conversation) {
      throw createError({ statusCode: 404, message: 'Conversation not found' })
    }

    const integration = conversation.integrations
    let externalMessageId: string | null = null
    let sendStatus = 'sent'

    // Send via appropriate channel API
    if (integration?.is_active && integration?.credentials) {
      try {
        switch (conversation.channel) {
          case 'facebook':
          case 'instagram': {
            const accessToken = integration.credentials.access_token
            const recipientId = conversation.external_id

            if (accessToken && recipientId) {
              const fbResponse = await $fetch<{ message_id: string }>(
                `https://graph.facebook.com/v19.0/me/messages`,
                {
                  method: 'POST',
                  query: { access_token: accessToken },
                  body: {
                    recipient: { id: recipientId },
                    message: { text: content },
                    messaging_type: 'RESPONSE',
                  },
                }
              )
              externalMessageId = fbResponse?.message_id || null
              sendStatus = 'delivered'
            }
            break
          }

          case 'email': {
            // SMTP send would go here
            // For now, mark as sent (implement nodemailer in production)
            sendStatus = 'sent'
            break
          }

          case 'google_business': {
            // Google Business Messages API
            sendStatus = 'sent'
            break
          }
        }
      } catch (sendErr: any) {
        console.error(`[Send] Channel send failed (${conversation.channel}):`, sendErr.message)
        sendStatus = 'failed'
      }
    }

    // Save outbound interaction to DB
    const { data: interaction, error: insertError } = await supabase
      .from('interactions')
      .insert({
        tenant_id,
        conversation_id,
        integration_id: integration?.id || null,
        channel: conversation.channel,
        direction: 'outbound',
        content,
        external_id: externalMessageId,
        status: sendStatus,
        is_read: true,
      })
      .select()
      .single()

    if (insertError) throw insertError

    // Update conversation last_message_at
    await supabase
      .from('conversations')
      .update({ last_message_at: new Date().toISOString() })
      .eq('id', conversation_id)

    return { ok: true, data: interaction }
  } catch (err: any) {
    console.error('[Send] Error:', err)
    throw createError({ statusCode: 500, message: err.message })
  }
})
