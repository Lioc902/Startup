/**
 * Composable for Product Roadmap & Feedback
 */
export const useRoadmap = () => {
  const supabase = useSupabaseClient()
  const { tenantId } = useTenant()

  const roadmapItems = useState<any[]>('roadmapItems', () => [])
  const feedbacks = useState<any[]>('feedbacks', () => [])
  const loading = ref(false)

  const KANBAN_COLUMNS = [
    { id: 'backlog', label: 'Backlog', color: 'text-text-secondary' },
    { id: 'planned', label: 'Planejado', color: 'text-status-info' },
    { id: 'in_progress', label: 'Em Progresso', color: 'text-status-warning' },
    { id: 'in_review', label: 'Em Revisão', color: 'text-brand-neon' },
    { id: 'completed', label: 'Concluído', color: 'text-status-success' },
  ]

  const itemsByStatus = computed(() => {
    const grouped: Record<string, any[]> = {}
    KANBAN_COLUMNS.forEach(col => {
      grouped[col.id] = roadmapItems.value
        .filter(item => item.status === col.id)
        .sort((a, b) => a.position - b.position)
    })
    return grouped
  })

  const fetchRoadmap = async () => {
    if (!tenantId.value) return
    loading.value = true
    try {
      const { data, error } = await supabase
        .from('roadmap_items')
        .select('*, feedbacks(id, title, votes)')
        .eq('tenant_id', tenantId.value)
        .order('position', { ascending: true })

      if (error) throw error
      roadmapItems.value = data || []
    } catch (err) {
      console.error('Failed to fetch roadmap:', err)
    } finally {
      loading.value = false
    }
  }

  const fetchFeedbacks = async () => {
    if (!tenantId.value) return
    try {
      const { data, error } = await supabase
        .from('feedbacks')
        .select('*, contacts(id, name, avatar_url)')
        .eq('tenant_id', tenantId.value)
        .order('votes', { ascending: false })

      if (error) throw error
      feedbacks.value = data || []
    } catch (err) {
      console.error('Failed to fetch feedbacks:', err)
    }
  }

  const createRoadmapItem = async (item: Partial<any>) => {
    if (!tenantId.value) return
    const { data, error } = await supabase
      .from('roadmap_items')
      .insert({ ...item, tenant_id: tenantId.value })
      .select()
      .single()

    if (error) throw error
    roadmapItems.value.push(data)
    return data
  }

  const updateRoadmapItem = async (id: string, updates: Partial<any>) => {
    const { data, error } = await supabase
      .from('roadmap_items')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    const idx = roadmapItems.value.findIndex(i => i.id === id)
    if (idx !== -1) roadmapItems.value[idx] = data
    return data
  }

  const moveItem = async (itemId: string, newStatus: string, newPosition: number) => {
    await updateRoadmapItem(itemId, { status: newStatus, position: newPosition })
  }

  const createFeedback = async (feedback: Partial<any>) => {
    if (!tenantId.value) return
    const { data, error } = await supabase
      .from('feedbacks')
      .insert({ ...feedback, tenant_id: tenantId.value })
      .select()
      .single()

    if (error) throw error
    feedbacks.value.unshift(data)
    return data
  }

  const voteFeedback = async (id: string) => {
    const item = feedbacks.value.find(f => f.id === id)
    if (!item) return
    const newVotes = (item.votes || 0) + 1
    await supabase.from('feedbacks').update({ votes: newVotes }).eq('id', id)
    item.votes = newVotes
  }

  return {
    roadmapItems,
    feedbacks,
    loading,
    KANBAN_COLUMNS,
    itemsByStatus,
    fetchRoadmap,
    fetchFeedbacks,
    createRoadmapItem,
    updateRoadmapItem,
    moveItem,
    createFeedback,
    voteFeedback,
  }
}
