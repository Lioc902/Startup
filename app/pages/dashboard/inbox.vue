<template>
  <div class="flex h-full overflow-hidden animate-fade-in">
    <!-- Column 1: Channel Filters -->
    <div class="w-56 flex-shrink-0 border-r border-border-subtle bg-bg-card flex flex-col">
      <div class="p-4 border-b border-border-subtle">
        <h2 class="text-text-primary font-semibold text-sm">Canais</h2>
      </div>
      <div class="flex-1 overflow-y-auto p-2 space-y-1">
        <button
          v-for="ch in channels"
          :key="ch.id"
          :class="[
            'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200',
            activeChannel === ch.id
              ? 'bg-brand-dark-green bg-opacity-20 text-brand-neon shadow-neon-sm'
              : 'text-text-secondary hover:bg-bg-elevated hover:text-text-primary'
          ]"
          @click="selectChannel(ch.id)"
        >
          <div :class="['w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0', ch.bg]">
            <component :is="ch.icon" class="w-3.5 h-3.5 text-white" />
          </div>
          <span class="flex-1 text-left">{{ ch.label }}</span>
          <span
            v-if="ch.count > 0"
            :class="[
              'text-xs px-1.5 py-0.5 rounded-full font-semibold',
              activeChannel === ch.id ? 'bg-brand-neon text-bg-main' : 'bg-bg-elevated text-text-muted'
            ]"
          >
            {{ ch.count }}
          </span>
        </button>

        <div class="pt-3 pb-1">
          <p class="text-text-muted text-xs font-semibold uppercase tracking-wider px-3 py-1">Status</p>
        </div>
        <button
          v-for="st in statusFilters"
          :key="st.id"
          :class="[
            'w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm transition-all duration-200',
            activeStatus === st.id
              ? 'bg-bg-elevated text-text-primary'
              : 'text-text-muted hover:bg-bg-elevated hover:text-text-secondary'
          ]"
          @click="activeStatus = st.id"
        >
          <div :class="['w-2 h-2 rounded-full flex-shrink-0', st.dot]" />
          {{ st.label }}
        </button>
      </div>
    </div>

    <!-- Column 2: Conversation List -->
    <div class="w-80 flex-shrink-0 border-r border-border-subtle flex flex-col bg-bg-main">
      <!-- Search -->
      <div class="p-3 border-b border-border-subtle">
        <div class="relative">
          <SearchIcon class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Buscar conversas..."
            class="input-dark pl-9 text-sm py-2"
          />
        </div>
      </div>

      <!-- Conversation List -->
      <div class="flex-1 overflow-y-auto">
        <div v-if="loadingConversations" class="flex items-center justify-center py-12">
          <LoaderIcon class="w-6 h-6 text-brand-neon animate-spin" />
        </div>

        <div v-else-if="filteredConversations.length === 0" class="flex flex-col items-center justify-center py-12 px-4 text-center">
          <MessageSquareIcon class="w-10 h-10 text-text-muted mb-3" />
          <p class="text-text-secondary text-sm font-medium">Nenhuma conversa</p>
          <p class="text-text-muted text-xs mt-1">Selecione outro canal ou status</p>
        </div>

        <div
          v-for="conv in filteredConversations"
          :key="conv.id"
          :class="[
            'flex items-start gap-3 p-3 border-b border-border-subtle cursor-pointer transition-all duration-150',
            activeConversation?.id === conv.id
              ? 'bg-brand-dark-green bg-opacity-10 border-l-2 border-l-brand-neon'
              : 'hover:bg-bg-elevated'
          ]"
          @click="setActiveConversation(conv)"
        >
          <!-- Avatar -->
          <div class="relative flex-shrink-0 mt-0.5">
            <div class="w-10 h-10 rounded-full bg-bg-card border border-border-subtle flex items-center justify-center">
              <span class="text-text-secondary text-sm font-medium">
                {{ getInitials(conv.contacts?.name || conv.sender_name || '?') }}
              </span>
            </div>
            <div :class="['absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full flex items-center justify-center border border-bg-main', channelBg(conv.channel)]">
              <component :is="channelIcon(conv.channel)" class="w-2.5 h-2.5 text-white" />
            </div>
          </div>

          <!-- Content -->
          <div class="flex-1 min-w-0">
            <div class="flex items-center justify-between mb-0.5">
              <p :class="['text-sm font-medium truncate', conv.unread_count > 0 ? 'text-text-primary' : 'text-text-secondary']">
                {{ conv.contacts?.name || conv.subject || 'Sem nome' }}
              </p>
              <span class="text-text-muted text-xs flex-shrink-0 ml-1">
                {{ formatTime(conv.last_message_at) }}
              </span>
            </div>
            <p class="text-text-muted text-xs truncate">{{ conv.subject || 'Sem assunto' }}</p>
            <div class="flex items-center gap-2 mt-1.5">
              <span :class="['badge text-xs', statusBadge(conv.status)]">{{ statusLabel(conv.status) }}</span>
              <span v-if="conv.priority === 'urgent'" class="badge badge-error">Urgente</span>
            </div>
          </div>

          <!-- Unread badge -->
          <div v-if="conv.unread_count > 0" class="flex-shrink-0 mt-1">
            <span class="w-5 h-5 bg-brand-neon text-bg-main text-xs font-bold rounded-full flex items-center justify-center">
              {{ conv.unread_count > 9 ? '9+' : conv.unread_count }}
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- Column 3: Active Chat -->
    <div class="flex-1 flex flex-col min-w-0 bg-bg-main">
      <!-- Empty state -->
      <div v-if="!activeConversation" class="flex-1 flex flex-col items-center justify-center text-center p-8">
        <div class="w-20 h-20 rounded-3xl bg-bg-card border border-border-subtle flex items-center justify-center mb-4">
          <MessageSquareIcon class="w-10 h-10 text-text-muted" />
        </div>
        <h3 class="text-text-primary font-semibold text-lg mb-2">Selecione uma conversa</h3>
        <p class="text-text-muted text-sm max-w-xs">Escolha uma conversa na lista ao lado para começar a responder</p>
      </div>

      <!-- Active conversation -->
      <template v-else>
        <!-- Chat Header -->
        <div class="flex items-center gap-4 px-5 py-4 border-b border-border-subtle bg-bg-card">
          <div class="relative">
            <div class="w-10 h-10 rounded-full bg-bg-elevated border border-border-subtle flex items-center justify-center">
              <span class="text-text-secondary text-sm font-medium">
                {{ getInitials(activeConversation.contacts?.name || '?') }}
              </span>
            </div>
            <div :class="['absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full flex items-center justify-center border border-bg-card', channelBg(activeConversation.channel)]">
              <component :is="channelIcon(activeConversation.channel)" class="w-2.5 h-2.5 text-white" />
            </div>
          </div>
          <div class="flex-1 min-w-0">
            <p class="text-text-primary font-semibold text-sm">
              {{ activeConversation.contacts?.name || activeConversation.subject || 'Conversa' }}
            </p>
            <p class="text-text-muted text-xs flex items-center gap-1.5">
              <component :is="channelIcon(activeConversation.channel)" class="w-3 h-3" />
              {{ channelLabel(activeConversation.channel) }}
              <span class="text-border-subtle">•</span>
              {{ statusLabel(activeConversation.status) }}
            </p>
          </div>
          <div class="flex items-center gap-2">
            <button
              class="btn-ghost text-xs py-1.5 px-3"
              @click="updateStatus(activeConversation.id, 'resolved')"
            >
              <CheckIcon class="w-3.5 h-3.5 mr-1" />
              Resolver
            </button>
            <button class="p-2 text-text-muted hover:text-text-primary hover:bg-bg-elevated rounded-xl transition-all">
              <MoreVerticalIcon class="w-4 h-4" />
            </button>
          </div>
        </div>

        <!-- Messages -->
        <div ref="messagesContainer" class="flex-1 overflow-y-auto p-5 space-y-4">
          <div v-if="loadingMessages" class="flex items-center justify-center py-8">
            <LoaderIcon class="w-5 h-5 text-brand-neon animate-spin" />
          </div>

          <div v-else-if="messages.length === 0" class="flex flex-col items-center justify-center py-12 text-center">
            <p class="text-text-muted text-sm">Nenhuma mensagem ainda</p>
          </div>

          <div
            v-for="msg in messages"
            :key="msg.id"
            :class="['flex gap-3', msg.direction === 'outbound' ? 'flex-row-reverse' : 'flex-row']"
          >
            <!-- Avatar (inbound only) -->
            <div v-if="msg.direction === 'inbound'" class="w-8 h-8 rounded-full bg-bg-card border border-border-subtle flex items-center justify-center flex-shrink-0 mt-1">
              <span class="text-text-muted text-xs">{{ getInitials(msg.sender_name || '?') }}</span>
            </div>

            <!-- Bubble -->
            <div :class="['max-w-xs lg:max-w-md xl:max-w-lg', msg.direction === 'outbound' ? 'items-end' : 'items-start', 'flex flex-col gap-1']">
              <div
                :class="[
                  'px-4 py-2.5 rounded-2xl text-sm leading-relaxed',
                  msg.direction === 'outbound'
                    ? 'bg-brand-neon text-bg-main rounded-tr-sm font-medium'
                    : 'bg-bg-card border border-border-subtle text-text-primary rounded-tl-sm'
                ]"
              >
                {{ msg.content }}
              </div>
              <div class="flex items-center gap-1.5 px-1">
                <span class="text-text-muted text-xs">{{ formatTime(msg.created_at) }}</span>
                <CheckCheckIcon v-if="msg.direction === 'outbound'" :class="['w-3 h-3', msg.status === 'read' ? 'text-brand-neon' : 'text-text-muted']" />
              </div>
            </div>
          </div>
        </div>

        <!-- Message Input -->
        <div class="border-t border-border-subtle bg-bg-card p-4">
          <!-- Quick actions -->
          <div class="flex items-center gap-2 mb-3">
            <button class="p-1.5 text-text-muted hover:text-brand-neon hover:bg-bg-elevated rounded-lg transition-all" title="Anexar arquivo">
              <PaperclipIcon class="w-4 h-4" />
            </button>
            <button class="p-1.5 text-text-muted hover:text-brand-neon hover:bg-bg-elevated rounded-lg transition-all" title="Emoji">
              <SmileIcon class="w-4 h-4" />
            </button>
            <button class="p-1.5 text-text-muted hover:text-brand-neon hover:bg-bg-elevated rounded-lg transition-all" title="Template">
              <FileTextIcon class="w-4 h-4" />
            </button>
          </div>

          <div class="flex items-end gap-3">
            <textarea
              v-model="newMessage"
              placeholder="Digite sua mensagem..."
              rows="2"
              class="input-dark flex-1 resize-none text-sm"
              @keydown.enter.exact.prevent="handleSend"
              @keydown.enter.shift.exact="newMessage += '\n'"
            />
            <button
              :class="['flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-200', newMessage.trim() ? 'bg-brand-neon text-bg-main shadow-neon-sm hover:shadow-neon-md' : 'bg-bg-elevated text-text-muted cursor-not-allowed']"
              :disabled="!newMessage.trim() || sendingMessage"
              @click="handleSend"
            >
              <LoaderIcon v-if="sendingMessage" class="w-4 h-4 animate-spin" />
              <SendIcon v-else class="w-4 h-4" />
            </button>
          </div>
          <p class="text-text-muted text-xs mt-2">Enter para enviar · Shift+Enter para nova linha</p>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  MessageSquareIcon,
  SearchIcon,
  LoaderIcon,
  SendIcon,
  CheckIcon,
  CheckCheckIcon,
  MoreVerticalIcon,
  PaperclipIcon,
  SmileIcon,
  FileTextIcon,
  FacebookIcon,
  InstagramIcon,
  MailIcon,
  StarIcon,
} from 'lucide-vue-next'
import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'
import 'dayjs/locale/pt-br'

definePageMeta({ layout: 'dashboard' })

dayjs.extend(relativeTime)
dayjs.locale('pt-br')

const {
  conversations,
  activeConversation,
  messages,
  loadingConversations,
  loadingMessages,
  sendingMessage,
  fetchConversations,
  sendMessage,
  setActiveConversation,
  subscribeToConversations,
} = useInteractions()

const supabase = useSupabaseClient()
const { tenantId } = useTenant()

const activeChannel = ref('all')
const activeStatus = ref('open')
const searchQuery = ref('')
const newMessage = ref('')
const messagesContainer = ref<HTMLElement>()

const channels = [
  { id: 'all', label: 'Todos', icon: MessageSquareIcon, bg: 'bg-bg-elevated', count: 12 },
  { id: 'instagram', label: 'Instagram', icon: InstagramIcon, bg: 'bg-channel-instagram', count: 5 },
  { id: 'facebook', label: 'Facebook', icon: FacebookIcon, bg: 'bg-channel-facebook', count: 3 },
  { id: 'email', label: 'E-mail', icon: MailIcon, bg: 'bg-channel-email', count: 2 },
  { id: 'google_business', label: 'Google', icon: StarIcon, bg: 'bg-channel-google', count: 2 },
]

const statusFilters = [
  { id: 'open', label: 'Abertos', dot: 'bg-status-success' },
  { id: 'pending', label: 'Pendentes', dot: 'bg-status-warning' },
  { id: 'resolved', label: 'Resolvidos', dot: 'bg-text-muted' },
]

const filteredConversations = computed(() => {
  let list = conversations.value
  if (activeChannel.value !== 'all') list = list.filter(c => c.channel === activeChannel.value)
  if (activeStatus.value) list = list.filter(c => c.status === activeStatus.value)
  if (searchQuery.value) {
    const q = searchQuery.value.toLowerCase()
    list = list.filter(c =>
      c.contacts?.name?.toLowerCase().includes(q) ||
      c.subject?.toLowerCase().includes(q)
    )
  }
  return list
})

const selectChannel = (id: string) => {
  activeChannel.value = id
  fetchConversations(id === 'all' ? undefined : id, activeStatus.value)
}

const handleSend = async () => {
  if (!newMessage.value.trim() || !activeConversation.value) return
  const content = newMessage.value.trim()
  newMessage.value = ''
  try {
    await sendMessage(activeConversation.value.id, content)
    await nextTick()
    scrollToBottom()
  } catch (err) {
    newMessage.value = content
  }
}

const updateStatus = async (id: string, status: string) => {
  await supabase.from('conversations').update({ status }).eq('id', id)
  const conv = conversations.value.find(c => c.id === id)
  if (conv) conv.status = status
}

const scrollToBottom = () => {
  if (messagesContainer.value) {
    messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
  }
}

const getInitials = (name: string) =>
  name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)

const formatTime = (ts: string) => dayjs(ts).fromNow()

const channelIcon = (channel: string) => {
  const map: Record<string, any> = {
    instagram: InstagramIcon,
    facebook: FacebookIcon,
    email: MailIcon,
    google_business: StarIcon,
  }
  return map[channel] || MessageSquareIcon
}

const channelBg = (channel: string) => {
  const map: Record<string, string> = {
    instagram: 'bg-channel-instagram',
    facebook: 'bg-channel-facebook',
    email: 'bg-channel-email',
    google_business: 'bg-channel-google',
  }
  return map[channel] || 'bg-bg-elevated'
}

const channelLabel = (channel: string) => {
  const map: Record<string, string> = {
    instagram: 'Instagram',
    facebook: 'Facebook',
    email: 'E-mail',
    google_business: 'Google Meu Negócio',
  }
  return map[channel] || channel
}

const statusLabel = (status: string) => {
  const map: Record<string, string> = {
    open: 'Aberto',
    pending: 'Pendente',
    resolved: 'Resolvido',
    spam: 'Spam',
  }
  return map[status] || status
}

const statusBadge = (status: string) => {
  const map: Record<string, string> = {
    open: 'bg-status-success bg-opacity-15 text-status-success border border-status-success border-opacity-30',
    pending: 'bg-status-warning bg-opacity-15 text-status-warning border border-status-warning border-opacity-30',
    resolved: 'bg-bg-elevated text-text-muted border border-border-subtle',
    spam: 'bg-status-error bg-opacity-15 text-status-error border border-status-error border-opacity-30',
  }
  return map[status] || 'bg-bg-elevated text-text-muted'
}

watch(messages, async () => {
  await nextTick()
  scrollToBottom()
})

onMounted(() => {
  fetchConversations()
  subscribeToConversations()
})
</script>
