/**
 * POST /api/financial/transaction
 * Cria ou atualiza uma transação financeira
 */
import { createClient } from '@supabase/supabase-js'

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const body = await readBody(event)

  const { tenant_id, type, category, description, amount, status, due_date, notes, recurrence } = body

  if (!tenant_id || !type || !category || !description || !amount) {
    throw createError({ statusCode: 400, message: 'Campos obrigatórios: tenant_id, type, category, description, amount' })
  }

  const supabase = createClient(
    config.public.supabaseUrl,
    config.supabaseServiceKey || config.public.supabaseKey
  )

  const { data, error } = await supabase
    .from('financial_transactions')
    .insert({
      tenant_id,
      type,
      category,
      description,
      amount: parseFloat(amount),
      status: status || 'pending',
      due_date: due_date || null,
      notes: notes || null,
      recurrence: recurrence || 'none',
    })
    .select()
    .single()

  if (error) throw createError({ statusCode: 500, message: error.message })

  return { ok: true, data }
})
