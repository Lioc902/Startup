/**
 * Composable to get current tenant context
 */
export const useTenant = () => {
  // Mock data for demo/preview mode
  const MOCK_TENANT = {
    id: '00000000-0000-0000-0000-000000000001',
    name: 'Acme Corp Demo',
    slug: 'acme-demo',
    plan: 'growth',
  }
  const MOCK_USER = {
    id: '00000000-0000-0000-0000-000000000002',
    full_name: 'Lucas Oliveira',
    email: 'lucas@acme.com',
    role: 'owner',
    tenant_id: MOCK_TENANT.id,
    tenants: MOCK_TENANT,
  }

  const tenant = useState<any>('tenant', () => MOCK_TENANT)
  const currentUser = useState<any>('currentUser', () => MOCK_USER)
  const loading = useState<boolean>('tenantLoading', () => false)

  const fetchTenant = async () => {
    // In demo mode, data is already set
    tenant.value = MOCK_TENANT
    currentUser.value = MOCK_USER
  }

  const tenantId = computed(() => tenant.value?.id || MOCK_TENANT.id)

  return {
    tenant,
    currentUser,
    tenantId,
    loading,
    fetchTenant,
  }
}
