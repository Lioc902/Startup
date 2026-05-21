/**
 * POST /api/employees/invite
 * Cria convite de funcionário e envia e-mail via Supabase Auth
 */
import { createClient } from '@supabase/supabase-js'

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const body = await readBody(event)

  const { tenant_id, email, full_name, role } = body

  if (!tenant_id || !email || !role) {
    throw createError({ statusCode: 400, message: 'Campos obrigatórios: tenant_id, email, role' })
  }

  const supabase = createClient(
    config.public.supabaseUrl,
    config.supabaseServiceKey || config.public.supabaseKey
  )

  // Salva o convite no banco
  const { data: invite, error: inviteError } = await supabase
    .from('employee_invites')
    .upsert({
      tenant_id,
      email,
      full_name: full_name || null,
      role,
      status: 'pending',
      expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    }, { onConflict: 'tenant_id,email' })
    .select()
    .single()

  if (inviteError) throw createError({ statusCode: 500, message: inviteError.message })

  // Envia magic link via Supabase Auth (se service key disponível)
  try {
    const { error: authError } = await supabase.auth.admin.inviteUserByEmail(email, {
      data: {
        tenant_id,
        role,
        full_name: full_name || '',
        invite_token: invite.token,
      },
      redirectTo: `${config.public.appUrl || 'http://localhost:3000'}/auth/accept-invite?token=${invite.token}`,
    })
    if (authError) console.warn('[Invite] Auth invite failed (non-critical):', authError.message)
  } catch (e) {
    console.warn('[Invite] Auth invite skipped:', e)
  }

  return { ok: true, data: invite }
})
