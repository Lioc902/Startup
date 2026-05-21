/**
 * Composable for Product Roadmap & Feedback — Demo Mode
 */

const MOCK_ROADMAP = [
  { id: '1', title: 'Integração WhatsApp Business', description: 'Conectar API oficial do WhatsApp Business para atendimento direto', status: 'planned', priority: 'high', position: 1, target_date: '2026-07-01', tags: ['integração', 'whatsapp'], feedbacks: { votes: 42 } },
  { id: '2', title: 'Dashboard de Analytics Avançado', description: 'Métricas detalhadas por canal, agente e período', status: 'in_progress', priority: 'high', position: 2, target_date: '2026-06-15', tags: ['analytics'], feedbacks: { votes: 38 } },
  { id: '3', title: 'Automação de Respostas com IA', description: 'Sugestões automáticas baseadas no histórico de conversas', status: 'backlog', priority: 'medium', position: 3, target_date: null, tags: ['ia', 'automação'], feedbacks: { votes: 29 } },
  { id: '4', title: 'App Mobile para Agentes', description: 'Aplicativo iOS e Android para atendimento em qualquer lugar', status: 'backlog', priority: 'medium', position: 4, target_date: null, tags: ['mobile'], feedbacks: { votes: 21 } },
  { id: '5', title: 'Relatórios Exportáveis em PDF', description: 'Exportar relatórios de atendimento e performance', status: 'completed', priority: 'low', position: 5, target_date: '2026-05-01', tags: ['relatórios'], feedbacks: { votes: 15 } },
  { id: '6', title: 'Chatbot com Fluxos Visuais', description: 'Editor drag-and-drop para criar fluxos de atendimento automático', status: 'planned', priority: 'high', position: 6, target_date: '2026-08-01', tags: ['chatbot', 'automação'], feedbacks: { votes: 55 } },
  { id: '7', title: 'Integração com CRMs externos', description: 'Sincronizar contatos com Salesforce, HubSpot e Pipedrive', status: 'in_review', priority: 'medium', position: 7, target_date: '2026-06-30', tags: ['integração', 'crm'], feedbacks: { votes: 33 } },
]

const MOCK_FEEDBACKS = [
  { id: 'f1', title: 'Quero poder responder pelo celular', description: 'Seria ótimo ter um app mobile para responder clientes de qualquer lugar', category: 'feature', priority: 'high', status: 'planned', votes: 67, contacts: { name: 'Maria Santos' } },
  { id: 'f2', title: 'Integração com Telegram', description: 'Muitos clientes usam Telegram, seria importante ter esse canal', category: 'feature', priority: 'medium', status: 'under_review', votes: 45, contacts: { name: 'João Oliveira' } },
  { id: 'f3', title: 'Bug: mensagens duplicadas no inbox', description: 'Às vezes a mesma mensagem aparece duas vezes na lista', category: 'bug', priority: 'high', status: 'in_progress', votes: 38, contacts: { name: 'Ana Costa' } },
  { id: 'f4', title: 'Filtro por data nas conversas', description: 'Preciso filtrar conversas por período para relatórios', category: 'improvement', priority: 'medium', status: 'new', votes: 29, contacts: { name: 'Carlos Lima' } },
  { id: 'f5', title: 'Templates de resposta rápida', description: 'Salvar respostas frequentes para usar com um clique', category: 'feature', priority: 'medium', status: 'completed', votes: 52, contacts: { name: 'Fernanda Rocha' } },
  { id: 'f6', title: 'Notificações por e-mail', description: 'Receber e-mail quando chegar nova mensagem urgente', category: 'feature', priority: 'low', status: 'new', votes: 18, contacts: { name: 'Roberto Alves' } },
]
export const useRoadmap = () => {
  const supabase = useSupabaseClient()
  const { tenantId } = useTenant()

  const roadmapItems = useState<any[]>('roadmapItems', () => [...MOCK_ROADMAP])
  const feedbacks = useState<any[]>('feedbacks', () => [...MOCK_FEEDBACKS])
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
    loading.value = true
    await new Promise(r => setTimeout(r, 200))
    roadmapItems.value = [...MOCK_ROADMAP]
    loading.value = false
  }

  const fetchFeedbacks = async () => {
    feedbacks.value = [...MOCK_FEEDBACKS]
  }

  const createRoadmapItem = async (item: Partial<any>) => {
    const newItem = { ...item, id: String(Date.now()), tenant_id: 'demo', created_at: new Date().toISOString(), updated_at: new Date().toISOString() }
    roadmapItems.value.push(newItem)
    return newItem
  }

  const updateRoadmapItem = async (id: string, updates: Partial<any>) => {
    const idx = roadmapItems.value.findIndex(i => i.id === id)
    if (idx !== -1) roadmapItems.value[idx] = { ...roadmapItems.value[idx], ...updates }
    return roadmapItems.value[idx]
  }

  const moveItem = async (itemId: string, newStatus: string, newPosition: number) => {
    await updateRoadmapItem(itemId, { status: newStatus, position: newPosition })
  }

  const createFeedback = async (feedback: Partial<any>) => {
    const newFb = { ...feedback, id: String(Date.now()), votes: 0, contacts: { name: 'Você' }, created_at: new Date().toISOString() }
    feedbacks.value.unshift(newFb)
    return newFb
  }

  const voteFeedback = async (id: string) => {
    const item = feedbacks.value.find(f => f.id === id)
    if (item) item.votes = (item.votes || 0) + 1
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
