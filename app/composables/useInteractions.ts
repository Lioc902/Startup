/**
 * Composable for Omnichannel Interactions
 */
export const useInteractions = () => {
  const supabase = useSupabaseClient()
  const { tenantId } = useTenant()

  const conversations = useState<any[]>('conversations', () => [])
  const activeConversation = useState<any>('activeConversation', () => null)
  const messages = useState<any[]>('messages', () => [])
  const loadingConversations = ref(false)
  const loadingMessages = ref(false)
  const sendingMessage = ref(false)

  const fetchConversations = async (channel?: string, status?: string) => {
    if (!tenantId.value) return
    loadingConversations.value = true
    try {
      let query = supabase
        .from('conversations')
        .select(`
          *,
          contacts(id, name, email, avatar_url),
          integrations(id, channel, name, page_name)
        `)
        .eq('tenant_id', tenantId.value)
        .order('last_message_at', { ascending: false })

      if (channel && channel !== 'all') query = query.eq('channel', channel)
      if (status) query = query.eq('status', status)

      const { data, error } = await query
      if (error) throw error
      conversations.value = data || []
    } catch (err) {
      console.error('Failed to fetch conversations:', err)
    } finally {
      loadingConversations.value = false
    }
  }

  const fetchMessages = async (conversationId: string) => {
    loadingMessages.value = true
    try {
      const { data, error } = await supabase
        .from('interactions')
        .select('*')
        .eq('conversation_id', conversationId)
        .order('created_at', { ascending: true })

      if (error) throw error
      messages.value = data || []

      // Mark as read
      await supabase
        .from('interactions')
        .update({ is_read: true })
        .eq('conversation_id', conversationId)
        .eq('direction', 'inbound')
        .eq('is_read', false)
    } catch (err) {
      console.error('Failed to fetch messages:', err)
    } finally {
      loadingMessages.value = false
    }
  }

  const sendMessage = async (conversationId: string, content: string) => {
    if (!tenantId.value || !content.trim()) return
    sendingMessage.value = true
    try {
      const { data, error } = await $fetch('/api/messages/send', {
        method: 'POST',
        body: {
          tenant_id: tenantId.value,
          conversation_id: conversationId,
          content,
        },
      })
      if (error) throw new Error(error)
      // Optimistic update
      messages.value.push(data)
      return data
    } catch (err) {
      console.error('Failed to send message:', err)
      throw err
    } finally {
      sendingMessage.value = false
    }
  }

  const setActiveConversation = async (conv: any) => {
    activeConversation.value = conv
    if (conv?.id) await fetchMessages(conv.id)
  }

  // Real-time subscription
  const subscribeToConversations = () => {
    if (!tenantId.value) return
    return supabase
      .channel(`conversations:${tenantId.value}`)
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'interactions',
        filter: `tenant_id=eq.${tenantId.value}`,
      }, (payload) => {
        if (payload.eventType === 'INSERT') {
          const msg = payload.new
          if (msg.conversation_id === activeConversation.value?.id) {
            messages.value.push(msg)
          }
          // Update conversation last_message_at
          const conv = conversations.value.find(c => c.id === msg.conversation_id)
          if (conv) {
            conv.last_message_at = msg.created_at
            if (msg.direction === 'inbound') conv.unread_count = (conv.unread_count || 0) + 1
          }
        }
      })
      .subscribe()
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
