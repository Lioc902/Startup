/**
 * Composable to get current tenant context
 */
export const useTenant = () => {
  const supabase = useSupabaseClient()
  const user = useSupabaseUser()

  const tenant = useState<any>('tenant', () => null)
  const currentUser = useState<any>('currentUser', () => null)
  const loading = useState<boolean>('tenantLoading', () => false)

  const fetchTenant = async () => {
    if (!user.value) return
    loading.value = true
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*, tenants(*)')
        .eq('auth_user_id', user.value.id)
        .single()

      if (error) throw error
      currentUser.value = data
      tenant.value = data?.tenants
    } catch (err) {
      console.error('Failed to fetch tenant:', err)
    } finally {
      loading.value = false
    }
  }

  const tenantId = computed(() => tenant.value?.id || null)

  return {
    tenant,
    currentUser,
    tenantId,
    loading,
    fetchTenant,
  }
}
