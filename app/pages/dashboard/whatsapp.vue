<template>
  <div class="flex h-full overflow-hidden animate-fade-in">
    <!-- Sidebar: Contatos/Conversas -->
    <div class="w-80 flex-shrink-0 border-r border-border-subtle flex flex-col bg-bg-card">
      <!-- Header -->
      <div class="p-4 border-b border-border-subtle">
        <div class="flex items-center justify-between mb-3">
          <div class="flex items-center gap-2">
            <div class="w-8 h-8 rounded-xl bg-channel-whatsapp flex items-center justify-center">
              <MessageCircleIcon class="w-4 h-4 text-white" />
            </div>
            <h2 class="text-text-primary font-semibold text-sm">WhatsApp CRM</h2>
          </div>
          <button class="btn-neon text-xs py-1.5 px-3" @click="showNewChat = true">
            <PlusIcon class="w-3.5 h-3.5 mr-1" />
            Nova
          </button>
        </div>
        <div class="relative">
          <SearchIcon class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
          <input v-model="search" type="text" placeholder="Buscar contato..." class="input-dark pl-9 text-sm py-2" />
        </div>
      </div>

      <!-- Filter tabs -->
      <div class="flex border-b border-border-subtle">
        <button
          v-for="tab in tabs" :key="tab.id"
          :class="['flex-1 py-2.5 text-xs font-medium transition-all', activeTab === tab.id ? 'text-brand-neon border-b-2 border-brand-neon' : 'text-text-muted hover:text-text-secondary']"
          @click="activeTab = tab.id"
        >
          {{ tab.label }}
          <span v-if="tab.count" class="ml-1 bg-brand-neon text-bg-main text-xs px-1.5 py-0.5 rounded-full">{{ tab.count }}</span>
        </button>
      </div>

      <!-- Conversation list -->
      <div class="flex-1 overflow-y-auto">
        <div
          v-for="conv in filteredConvs" :key="conv.id"
          :class="['flex items-start gap-3 p-3 border-b border-border-subtle cursor-pointer transition-all', activeConv?.id === conv.id ? 'bg-channel-whatsapp bg-opacity-10 border-l-2 border-l-channel-whatsapp' : 'hover:bg-bg-elevated']"
          @click="selectConv(conv)"
        >
          <div class="relative flex-shrink-0">
            <div class="w-10 h-10 rounded-full bg-bg-elevated border border-border-subtle flex items-center justify-center">
              <span class="text-text-secondary text-sm font-medium">{{ initials(conv.name) }}</span>
            </div>
            <span :class="['absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-bg-card', conv.online ? 'bg-status-success' : 'bg-text-muted']" />
          </div>
          <div class="flex-1 min-w-0">
            <div class="flex items-center justify-between mb-0.5">
              <p :class="['text-sm font-medium truncate', conv.unread > 0 ? 'text-text-primary' : 'text-text-secondary']">{{ conv.name }}</p>
              <span class="text-text-muted text-xs flex-shrink-0 ml-1">{{ conv.time }}</span>
            </div>
            <p class="text-text-muted text-xs truncate">{{ conv.lastMsg }}</p>
            <div class="flex items-center gap-2 mt-1">
              <span v-if="conv.tag" :class="['badge text-xs', tagColor(conv.tag)]">{{ conv.tag }}</span>
            </div>
          </div>
          <div v-if="conv.unread > 0" class="w-5 h-5 bg-channel-whatsapp text-white text-xs font-bold rounded-full flex items-center justify-center flex-shrink-0 mt-1">
            {{ conv.unread }}
          </div>
        </div>
      </div>
    </div>

    <!-- Chat Area -->
    <div class="flex-1 flex flex-col min-w-0">
      <!-- Empty state -->
      <div v-if="!activeConv" class="flex-1 flex flex-col items-center justify-center text-center p-8">
        <div class="w-20 h-20 rounded-3xl bg-channel-whatsapp bg-opacity-10 border border-channel-whatsapp border-opacity-20 flex items-center justify-center mb-4">
          <MessageCircleIcon class="w-10 h-10 text-channel-whatsapp" />
        </div>
        <h3 class="text-text-primary font-semibold text-lg mb-2">WhatsApp CRM</h3>
        <p class="text-text-muted text-sm max-w-xs">Selecione uma conversa ou inicie um novo atendimento</p>
        <button class="btn-neon mt-4 text-sm" @click="showNewChat = true">
          <PlusIcon class="w-4 h-4 mr-1.5" />
          Nova Conversa
        </button>
      </div>

      <!-- Active chat -->
      <template v-else>
        <!-- Chat header -->
        <div class="flex items-center gap-4 px-5 py-3.5 border-b border-border-subtle bg-bg-card">
          <div class="relative">
            <div class="w-10 h-10 rounded-full bg-bg-elevated border border-border-subtle flex items-center justify-center">
              <span class="text-text-secondary text-sm font-medium">{{ initials(activeConv.name) }}</span>
            </div>
            <span :class="['absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-bg-card', activeConv.online ? 'bg-status-success' : 'bg-text-muted']" />
          </div>
          <div class="flex-1">
            <p class="text-text-primary font-semibold text-sm">{{ activeConv.name }}</p>
            <p class="text-text-muted text-xs">{{ activeConv.phone }} · {{ activeConv.online ? 'Online agora' : 'Visto por último ' + activeConv.lastSeen }}</p>
          </div>
          <div class="flex items-center gap-2">
            <span :class="['badge text-xs', tagColor(activeConv.tag)]">{{ activeConv.tag }}</span>
            <button class="p-2 text-text-muted hover:text-brand-neon hover:bg-bg-elevated rounded-xl transition-all" @click="showContactInfo = !showContactInfo">
              <InfoIcon class="w-4 h-4" />
            </button>
            <select v-model="activeConv.tag" class="input-dark text-xs py-1.5 px-2 w-32">
              <option value="lead">Lead</option>
              <option value="cliente">Cliente</option>
              <option value="suporte">Suporte</option>
              <option value="vip">VIP</option>
              <option value="inativo">Inativo</option>
            </select>
          </div>
        </div>

        <div class="flex flex-1 overflow-hidden">
          <!-- Messages -->
          <div ref="msgBox" class="flex-1 overflow-y-auto p-5 space-y-3" style="background: repeating-linear-gradient(0deg,#0F0F0F,#0F0F0F 24px,#111111 24px,#111111 25px)">
            <div v-for="msg in activeMessages" :key="msg.id" :class="['flex gap-2', msg.from === 'me' ? 'flex-row-reverse' : 'flex-row']">
              <div :class="['max-w-xs lg:max-w-md px-4 py-2.5 rounded-2xl text-sm leading-relaxed shadow-card', msg.from === 'me' ? 'bg-channel-whatsapp text-white rounded-tr-sm' : 'bg-bg-card border border-border-subtle text-text-primary rounded-tl-sm']">
                <p>{{ msg.text }}</p>
                <div :class="['flex items-center gap-1 mt-1', msg.from === 'me' ? 'justify-end' : 'justify-start']">
                  <span :class="['text-xs', msg.from === 'me' ? 'text-white text-opacity-70' : 'text-text-muted']">{{ msg.time }}</span>
                  <CheckCheckIcon v-if="msg.from === 'me'" :class="['w-3 h-3', msg.read ? 'text-blue-300' : 'text-white text-opacity-60']" />
                </div>
              </div>
            </div>
          </div>

          <!-- Contact info panel -->
          <div v-if="showContactInfo" class="w-72 flex-shrink-0 border-l border-border-subtle bg-bg-card overflow-y-auto">
            <div class="p-4 border-b border-border-subtle flex items-center justify-between">
              <h3 class="text-text-primary font-semibold text-sm">Informações</h3>
              <button class="text-text-muted hover:text-text-primary" @click="showContactInfo = false"><XIcon class="w-4 h-4" /></button>
            </div>
            <div class="p-4 space-y-4">
              <div class="text-center">
                <div class="w-16 h-16 rounded-full bg-channel-whatsapp bg-opacity-20 border border-channel-whatsapp border-opacity-30 flex items-center justify-center mx-auto mb-2">
                  <span class="text-channel-whatsapp font-bold text-xl">{{ initials(activeConv.name) }}</span>
                </div>
                <p class="text-text-primary font-semibold">{{ activeConv.name }}</p>
                <p class="text-text-muted text-xs">{{ activeConv.phone }}</p>
              </div>
              <div class="space-y-2">
                <div v-for="info in contactDetails" :key="info.label" class="flex items-center justify-between p-2.5 bg-bg-elevated rounded-xl">
                  <span class="text-text-muted text-xs">{{ info.label }}</span>
                  <span class="text-text-secondary text-xs font-medium">{{ info.value }}</span>
                </div>
              </div>
              <div>
                <p class="text-text-muted text-xs font-semibold uppercase tracking-wider mb-2">Notas</p>
                <textarea v-model="activeConv.notes" rows="3" placeholder="Adicionar nota..." class="input-dark text-xs resize-none w-full" />
              </div>
              <button class="btn-neon w-full text-sm">Salvar</button>
            </div>
          </div>
        </div>

        <!-- Input -->
        <div class="border-t border-border-subtle bg-bg-card p-4">
          <!-- Quick replies -->
          <div class="flex gap-2 mb-3 overflow-x-auto pb-1">
            <button v-for="qr in quickReplies" :key="qr" class="flex-shrink-0 text-xs px-3 py-1.5 bg-bg-elevated border border-border-subtle text-text-secondary rounded-full hover:border-channel-whatsapp hover:text-channel-whatsapp transition-all" @click="newMsg = qr">
              {{ qr }}
            </button>
          </div>
          <div class="flex items-end gap-3">
            <div class="flex gap-1">
              <button class="p-2 text-text-muted hover:text-channel-whatsapp hover:bg-bg-elevated rounded-xl transition-all"><PaperclipIcon class="w-4 h-4" /></button>
              <button class="p-2 text-text-muted hover:text-channel-whatsapp hover:bg-bg-elevated rounded-xl transition-all"><SmileIcon class="w-4 h-4" /></button>
            </div>
            <textarea v-model="newMsg" rows="2" placeholder="Digite uma mensagem..." class="input-dark flex-1 resize-none text-sm" @keydown.enter.exact.prevent="send" />
            <button :class="['w-10 h-10 rounded-xl flex items-center justify-center transition-all flex-shrink-0', newMsg.trim() ? 'bg-channel-whatsapp text-white shadow-md hover:opacity-90' : 'bg-bg-elevated text-text-muted cursor-not-allowed']" :disabled="!newMsg.trim()" @click="send">
              <SendIcon class="w-4 h-4" />
            </button>
          </div>
        </div>
      </template>
    </div>

    <!-- New Chat Modal -->
    <Teleport to="body">
      <div v-if="showNewChat" class="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4" @click.self="showNewChat = false">
        <div class="card w-full max-w-md p-6 animate-fade-in">
          <div class="flex items-center justify-between mb-5">
            <h3 class="text-text-primary font-semibold">Nova Conversa WhatsApp</h3>
            <button class="text-text-muted hover:text-text-primary" @click="showNewChat = false"><XIcon class="w-5 h-5" /></button>
          </div>
          <div class="space-y-4">
            <div>
              <label class="block text-text-secondary text-sm font-medium mb-1.5">Nome do Contato</label>
              <input v-model="newContact.name" type="text" placeholder="Ex: João Silva" class="input-dark" />
            </div>
            <div>
              <label class="block text-text-secondary text-sm font-medium mb-1.5">Número WhatsApp</label>
              <input v-model="newContact.phone" type="tel" placeholder="+55 11 99999-9999" class="input-dark" />
            </div>
            <div>
              <label class="block text-text-secondary text-sm font-medium mb-1.5">Tag</label>
              <select v-model="newContact.tag" class="input-dark">
                <option value="lead">Lead</option>
                <option value="cliente">Cliente</option>
                <option value="suporte">Suporte</option>
                <option value="vip">VIP</option>
              </select>
            </div>
            <div>
              <label class="block text-text-secondary text-sm font-medium mb-1.5">Mensagem inicial (opcional)</label>
              <textarea v-model="newContact.firstMsg" rows="2" placeholder="Olá! Como posso ajudar?" class="input-dark resize-none" />
            </div>
          </div>
          <div class="flex gap-3 mt-6">
            <button class="btn-ghost flex-1" @click="showNewChat = false">Cancelar</button>
            <button class="flex-1 py-2 rounded-xl font-semibold text-sm bg-channel-whatsapp text-white hover:opacity-90 transition-all" :disabled="!newContact.name || !newContact.phone" @click="startChat">
              <MessageCircleIcon class="w-4 h-4 inline mr-1.5" />
              Iniciar Conversa
            </button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { MessageCircleIcon, SearchIcon, PlusIcon, SendIcon, CheckCheckIcon, PaperclipIcon, SmileIcon, XIcon, InfoIcon } from 'lucide-vue-next'
import dayjs from 'dayjs'

definePageMeta({ layout: 'dashboard' })

const search = ref('')
const activeTab = ref('all')
const activeConv = ref<any>(null)
const showNewChat = ref(false)
const showContactInfo = ref(false)
const newMsg = ref('')
const msgBox = ref<HTMLElement>()

const tabs = [
  { id: 'all', label: 'Todas', count: 0 },
  { id: 'open', label: 'Abertas', count: 4 },
  { id: 'pending', label: 'Pendentes', count: 2 },
]

const conversations = ref([
  { id: '1', name: 'Maria Santos', phone: '+55 11 98765-4321', lastMsg: 'Oi! Quero saber sobre o produto 😊', time: '2m', unread: 2, tag: 'lead', status: 'open', online: true, lastSeen: 'agora', notes: '' },
  { id: '2', name: 'João Oliveira', phone: '+55 21 99123-4567', lastMsg: 'Quando chega meu pedido?', time: '15m', unread: 1, tag: 'cliente', status: 'open', online: false, lastSeen: '10 min atrás', notes: 'Cliente recorrente, pedido #4521' },
  { id: '3', name: 'Ana Costa', phone: '+55 31 98888-1234', lastMsg: 'Obrigada pelo atendimento!', time: '1h', unread: 0, tag: 'vip', status: 'open', online: false, lastSeen: '1h atrás', notes: '' },
  { id: '4', name: 'Carlos Lima', phone: '+55 11 97777-9999', lastMsg: 'Preciso de suporte técnico', time: '2h', unread: 0, tag: 'suporte', status: 'pending', online: false, lastSeen: '2h atrás', notes: '' },
  { id: '5', name: 'Fernanda Rocha', phone: '+55 85 96666-5555', lastMsg: 'Vocês têm desconto para atacado?', time: '3h', unread: 0, tag: 'lead', status: 'pending', online: true, lastSeen: 'agora', notes: '' },
  { id: '6', name: 'Roberto Alves', phone: '+55 51 95555-4444', lastMsg: 'Perfeito, muito obrigado!', time: '5h', unread: 0, tag: 'cliente', status: 'open', online: false, lastSeen: '5h atrás', notes: '' },
])

const allMessages = ref<Record<string, any[]>>({
  '1': [
    { id: 1, from: 'them', text: 'Olá! Vi o anúncio de vocês no Instagram 👀', time: '14:20', read: true },
    { id: 2, from: 'me', text: 'Olá Maria! Seja bem-vinda 😊 Como posso ajudar?', time: '14:21', read: true },
    { id: 3, from: 'them', text: 'Quero saber mais sobre o Produto X. Tem disponível?', time: '14:22', read: true },
    { id: 4, from: 'me', text: 'Sim! Temos em estoque. Qual cor você prefere?', time: '14:23', read: true },
    { id: 5, from: 'them', text: 'Oi! Quero saber sobre o produto 😊', time: '14:35', read: false },
  ],
  '2': [
    { id: 1, from: 'them', text: 'Bom dia! Fiz um pedido ontem e queria saber o prazo', time: '09:10', read: true },
    { id: 2, from: 'me', text: 'Bom dia João! Qual o número do seu pedido?', time: '09:12', read: true },
    { id: 3, from: 'them', text: 'É o #4521', time: '09:13', read: true },
    { id: 4, from: 'them', text: 'Quando chega meu pedido?', time: '09:45', read: false },
  ],
  '3': [
    { id: 1, from: 'me', text: 'Olá Ana! Seu pedido foi enviado hoje 🎉', time: '11:00', read: true },
    { id: 2, from: 'them', text: 'Que ótimo! Obrigada pelo atendimento!', time: '11:05', read: true },
  ],
})

const newContact = reactive({ name: '', phone: '', tag: 'lead', firstMsg: '' })

const filteredConvs = computed(() => {
  let list = conversations.value
  if (activeTab.value !== 'all') list = list.filter(c => c.status === activeTab.value)
  if (search.value) list = list.filter(c => c.name.toLowerCase().includes(search.value.toLowerCase()) || c.phone.includes(search.value))
  return list
})

const activeMessages = computed(() => allMessages.value[activeConv.value?.id] || [])

const contactDetails = computed(() => activeConv.value ? [
  { label: 'Telefone', value: activeConv.value.phone },
  { label: 'Tag', value: activeConv.value.tag },
  { label: 'Status', value: activeConv.value.status },
  { label: 'Última mensagem', value: activeConv.value.time },
] : [])

const quickReplies = ['Olá! Como posso ajudar? 😊', 'Aguarde um momento, por favor.', 'Vou verificar isso para você!', 'Obrigado pelo contato!', 'Pedido confirmado ✅']

const initials = (name: string) => name?.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2) || '?'

const tagColor = (tag: string) => ({
  lead: 'bg-status-info bg-opacity-15 text-status-info border border-status-info border-opacity-30',
  cliente: 'badge-neon',
  suporte: 'bg-status-warning bg-opacity-15 text-status-warning border border-status-warning border-opacity-30',
  vip: 'bg-purple-500 bg-opacity-15 text-purple-400 border border-purple-500 border-opacity-30',
  inativo: 'bg-bg-elevated text-text-muted border border-border-subtle',
}[tag] || 'bg-bg-elevated text-text-muted border border-border-subtle')

const selectConv = (conv: any) => {
  activeConv.value = conv
  conv.unread = 0
  showContactInfo.value = false
  nextTick(() => { if (msgBox.value) msgBox.value.scrollTop = msgBox.value.scrollHeight })
}

const send = () => {
  if (!newMsg.value.trim() || !activeConv.value) return
  const msg = { id: Date.now(), from: 'me', text: newMsg.value.trim(), time: dayjs().format('HH:mm'), read: false }
  if (!allMessages.value[activeConv.value.id]) allMessages.value[activeConv.value.id] = []
  allMessages.value[activeConv.value.id].push(msg)
  activeConv.value.lastMsg = msg.text
  activeConv.value.time = 'agora'
  newMsg.value = ''
  nextTick(() => { if (msgBox.value) msgBox.value.scrollTop = msgBox.value.scrollHeight })
}

const startChat = () => {
  const id = String(Date.now())
  const conv = { id, name: newContact.name, phone: newContact.phone, lastMsg: newContact.firstMsg || 'Conversa iniciada', time: 'agora', unread: 0, tag: newContact.tag, status: 'open', online: false, lastSeen: 'agora', notes: '' }
  conversations.value.unshift(conv)
  if (newContact.firstMsg) allMessages.value[id] = [{ id: 1, from: 'me', text: newContact.firstMsg, time: dayjs().format('HH:mm'), read: false }]
  Object.assign(newContact, { name: '', phone: '', tag: 'lead', firstMsg: '' })
  showNewChat.value = false
  selectConv(conv)
}
</script>
