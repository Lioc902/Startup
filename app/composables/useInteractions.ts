/**
 * Composable for Omnichannel Interactions — Demo Mode
 */

const MOCK_CONVERSATIONS = [
  { id: '1', channel: 'instagram', status: 'open', priority: 'normal', subject: 'Dúvida sobre produto', last_message_at: new Date(Date.now() - 2 * 60000).toISOString(), unread_count: 2, contacts: { id: 'c1', name: 'Maria Santos', email: 'maria@email.com', avatar_url: null }, integrations: { channel: 'instagram', name: 'Instagram', page_name: '@acme' } },
  { id: '2', channel: 'facebook', status: 'open', priority: 'high', subject: 'Reclamação sobre entrega', last_message_at: new Date(Date.now() - 15 * 60000).toISOString(), unread_count: 1, contacts: { id: 'c2', name: 'João Oliveira', email: 'joao@email.com', avatar_url: null }, integrations: { channel: 'facebook', name: 'Facebook', page_name: 'Acme Corp' } },
  { id: '3', channel: 'email', status: 'pending', priority: 'normal', subject: 'Re: Proposta comercial', last_message_at: new Date(Date.now() - 60 * 60000).toISOString(), unread_count: 0, contacts: { id: 'c3', name: 'Ana Costa', email: 'ana@empresa.com', avatar_url: null }, integrations: { channel: 'email', name: 'E-mail', page_name: 'contato@acme.com' } },
  { id: '4', channel: 'google_business', status: 'open', priority: 'urgent', subject: 'Avaliação negativa — resposta urgente', last_message_at: new Date(Date.now() - 2 * 3600000).toISOString(), unread_count: 0, contacts: { id: 'c4', name: 'Carlos Lima', email: null, avatar_url: null }, integrations: { channel: 'google_business', name: 'Google', page_name: 'Acme Corp' } },
  { id: '5', channel: 'instagram', status: 'resolved', priority: 'normal', subject: 'Pergunta sobre frete', last_message_at: new Date(Date.now() - 5 * 3600000).toISOString(), unread_count: 0, contacts: { id: 'c5', name: 'Fernanda Rocha', email: null, avatar_url: null }, integrations: { channel: 'instagram', name: 'Instagram', page_name: '@acme' } },
  { id: '6', channel: 'facebook', status: 'open', priority: 'normal', subject: 'Interesse em parceria', last_message_at: new Date(Date.now() - 8 * 3600000).toISOString(), unread_count: 3, contacts: { id: 'c6', name: 'Roberto Alves', email: null, avatar_url: null }, integrations: { channel: 'facebook', name: 'Facebook', page_name: 'Acme Corp' } },
]

const MOCK_MESSAGES: Record<string, any[]> = {
  '1': [
    { id: 'm1', conversation_id: '1', direction: 'inbound', content: 'Olá! Gostaria de saber mais sobre o produto X. Ele tem garantia?', created_at: new Date(Date.now() - 10 * 60000).toISOString(), sender_name: 'Maria Santos', status: 'read', is_read: true },
    { id: 'm2', conversation_id: '1', direction: 'outbound', content: 'Olá Maria! Sim, todos os nossos produtos têm garantia de 12 meses. Posso te ajudar com mais alguma informação?', created_at: new Date(Date.now() - 8 * 60000).toISOString(), sender_name: 'Você', status: 'read', is_read: true },
    { id: 'm3', conversation_id: '1', direction: 'inbound', content: 'Que ótimo! E qual o prazo de entrega para São Paulo?', created_at: new Date(Date.now() - 5 * 60000).toISOString(), sender_name: 'Maria Santos', status: 'delivered', is_read: false },
    { id: 'm4', conversation_id: '1', direction: 'inbound', content: 'Também queria saber se vocês fazem parcelamento no cartão 😊', created_at: new Date(Date.now() - 2 * 60000).toISOString(), sender_name: 'Maria Santos', status: 'delivered', is_read: false },
  ],
  '2': [
    { id: 'm5', conversation_id: '2', direction: 'inbound', content: 'Meu pedido #4521 foi enviado há 10 dias e ainda não chegou. Isso é um absurdo!', created_at: new Date(Date.now() - 30 * 60000).toISOString(), sender_name: 'João Oliveira', status: 'read', is_read: true },
    { id: 'm6', conversation_id: '2', direction: 'outbound', content: 'Olá João, lamentamos muito pelo transtorno. Vou verificar o status do seu pedido agora mesmo.', created_at: new Date(Date.now() - 20 * 60000).toISOString(), sender_name: 'Você', status: 'read', is_read: true },
    { id: 'm7', conversation_id: '2', direction: 'inbound', content: 'Por favor, me dê uma resposta logo. Preciso desse produto urgente.', created_at: new Date(Date.now() - 15 * 60000).toISOString(), sender_name: 'João Oliveira', status: 'delivered', is_read: false },
  ],
  '3': [
    { id: 'm8', conversation_id: '3', direction: 'inbound', content: 'Bom dia! Segue em anexo a proposta revisada conforme nossa conversa de ontem.', created_at: new Date(Date.now() - 2 * 3600000).toISOString(), sender_name: 'Ana Costa', status: 'read', is_read: true },
    { id: 'm9', conversation_id: '3', direction: 'outbound', content: 'Bom dia Ana! Recebi a proposta. Vou analisar e retorno até amanhã.', created_at: new Date(Date.now() - 60 * 60000).toISOString(), sender_name: 'Você', status: 'read', is_read: true },
  ],
}

export const useInteractions = () => {
  const conversations = useState<any[]>('conversations', () => [...MOCK_CONVERSATIONS])
  const activeConversation = useState<any>('activeConversation', () => null)
  const messages = useState<any[]>('messages', () => [])
  const loadingConversations = ref(false)
  const loadingMessages = ref(false)
  const sendingMessage = ref(false)

  const fetchConversations = async (channel?: string, status?: string) => {
    loadingConversations.value = true
    await new Promise(r => setTimeout(r, 300))
    let list = [...MOCK_CONVERSATIONS]
    if (channel && channel !== 'all') list = list.filter(c => c.channel === channel)
    if (status) list = list.filter(c => c.status === status)
    conversations.value = list
    loadingConversations.value = false
  }

  const fetchMessages = async (conversationId: string) => {
    loadingMessages.value = true
    await new Promise(r => setTimeout(r, 200))
    messages.value = MOCK_MESSAGES[conversationId] || []
    loadingMessages.value = false
  }

  const sendMessage = async (conversationId: string, content: string) => {
    sendingMessage.value = true
    await new Promise(r => setTimeout(r, 400))
    const newMsg = {
      id: `m${Date.now()}`,
      conversation_id: conversationId,
      direction: 'outbound',
      content,
      created_at: new Date().toISOString(),
      sender_name: 'Você',
      status: 'delivered',
      is_read: true,
    }
    messages.value.push(newMsg)
    if (!MOCK_MESSAGES[conversationId]) MOCK_MESSAGES[conversationId] = []
    MOCK_MESSAGES[conversationId].push(newMsg)
    const conv = conversations.value.find(c => c.id === conversationId)
    if (conv) conv.last_message_at = newMsg.created_at
    sendingMessage.value = false
    return newMsg
  }

  const setActiveConversation = async (conv: any) => {
    activeConversation.value = conv
    if (conv?.id) {
      await fetchMessages(conv.id)
      const c = conversations.value.find(c => c.id === conv.id)
      if (c) c.unread_count = 0
    }
  }

  const subscribeToConversations = () => {
    // No-op in demo mode
    return null
  }

  return {
    conversations,
    activeConversation,
    messages,
    loadingConversations,
    loadingMessages,
    sendingMessage,
    fetchConversations,
    fetchMessages,
    sendMessage,
    setActiveConversation,
    subscribeToConversations,
  }
}
