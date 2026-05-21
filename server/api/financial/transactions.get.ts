/**
 * GET /api/financial/transactions?tenant_id=&type=&status=&month=
 */
import { createClient } from '@supabase/supabase-js'

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const query = getQuery(event)
  const { tenant_id, type, status, month } = query

  if (!tenant_id) throw createError({ statusCode: 400, message: 'tenant_id required' })

  const supabase = createClient(
    config.public.supabaseUrl,
    config.supabaseServiceKey || config.public.supabaseKey
  )

  let q = supabase
    .from('financial_transactions')
    .select('*')
    .eq('tenant_id', tenant_id)
    .order('due_date', { ascending: false })

  if (type) q = q.eq('type', type)
  if (status) q = q.eq('status', status)
  if (month) {
    const [year, m] = String(month).split('-')
    const start = `${year}-${m}-01`
    const end = new Date(Number(year), Number(m), 0).toISOString().split('T')[0]
    q = q.gte('due_date', start).lte('due_date', end)
  }

  const { data, error } = await q
  if (error) throw createError({ statusCode: 500, message: error.message })

  return { ok: true, data }
})
