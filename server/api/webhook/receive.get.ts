/**
 * GET /api/webhook/receive
 * Facebook/Instagram webhook verification challenge
 */
export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const query = getQuery(event)

  const mode = query['hub.mode']
  const token = query['hub.verify_token']
  const challenge = query['hub.challenge']

  if (mode === 'subscribe' && token === (config.webhookSecret || 'omnicrm-webhook-secret')) {
    return challenge
  }

  throw createError({ statusCode: 403, message: 'Verification failed' })
})
