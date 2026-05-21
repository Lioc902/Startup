<template>
  <div class="p-6 space-y-6 animate-fade-in">
    <!-- Header -->
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-text-primary font-bold text-2xl">E-mail Marketing</h1>
        <p class="text-text-secondary text-sm mt-1">Crie e gerencie campanhas para seus contatos</p>
      </div>
      <button class="btn-neon text-sm" @click="openEditor()">
        <PlusIcon class="w-4 h-4 mr-1.5" />
        Nova Campanha
      </button>
    </div>

    <!-- Stats -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <div v-for="s in stats" :key="s.label" class="card p-4">
        <div class="flex items-center gap-3 mb-2">
          <div :class="['w-8 h-8 rounded-xl flex items-center justify-center', s.bg]">
            <component :is="s.icon" :class="['w-4 h-4', s.color]" />
          </div>
        </div>
        <p class="text-text-primary font-bold text-2xl">{{ s.value }}</p>
        <p class="text-text-muted text-xs mt-0.5">{{ s.label }}</p>
      </div>
    </div>

    <!-- Campaigns list -->
    <div class="space-y-3">
      <div v-for="camp in campaigns" :key="camp.id" class="card p-5 hover:border-brand-dark-green transition-all duration-200 group">
        <div class="flex items-start justify-between gap-4">
          <div class="flex items-start gap-4 flex-1 min-w-0">
            <div :class="['w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0', statusBg(camp.status)]">
              <component :is="statusIcon(camp.status)" :class="['w-5 h-5', statusColor(camp.status)]" />
            </div>
            <div class="flex-1 min-w-0">
              <div class="flex items-center gap-2 mb-1">
                <h3 class="text-text-primary font-semibold text-sm truncate">{{ camp.name }}</h3>
                <span :class="['badge text-xs', statusBadge(camp.status)]">{{ statusLabel(camp.status) }}</span>
              </div>
              <p class="text-text-muted text-xs mb-2">Assunto: {{ camp.subject }}</p>
              <div class="flex items-center gap-4 text-xs text-text-muted">
                <span class="flex items-center gap-1"><UsersIcon class="w-3 h-3" /> {{ camp.recipient_count.toLocaleString() }} destinatários</span>
                <span v-if="camp.sent_at" class="flex items-center gap-1"><CalendarIcon class="w-3 h-3" /> {{ formatDate(camp.sent_at) }}</span>
                <span v-if="camp.scheduled_at && camp.status === 'scheduled'" class="flex items-center gap-1 text-status-warning"><ClockIcon class="w-3 h-3" /> Agendado: {{ formatDate(camp.scheduled_at) }}</span>
              </div>
            </div>
          </div>

          <!-- Metrics (sent only) -->
          <div v-if="camp.status === 'sent'" class="flex items-center gap-6 flex-shrink-0">
            <div class="text-center">
              <p class="text-text-primary font-bold text-sm">{{ pct(camp.open_count, camp.recipient_count) }}</p>
              <p class="text-text-muted text-xs">Abertura</p>
            </div>
            <div class="text-center">
              <p class="text-text-primary font-bold text-sm">{{ pct(camp.click_count, camp.recipient_count) }}</p>
              <p class="text-text-muted text-xs">Cliques</p>
            </div>
            <div class="text-center">
              <p class="text-status-error font-bold text-sm">{{ pct(camp.bounce_count, camp.recipient_count) }}</p>
              <p class="text-text-muted text-xs">Bounce</p>
            </div>
          </div>

          <!-- Actions -->
          <div class="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
            <button class="p-1.5 text-text-muted hover:text-brand-neon hover:bg-bg-elevated rounded-lg transition-all" title="Duplicar" @click="duplicateCamp(camp)"><CopyIcon class="w-3.5 h-3.5" /></button>
            <button v-if="camp.status === 'draft'" class="p-1.5 text-text-muted hover:text-brand-neon hover:bg-bg-elevated rounded-lg transition-all" title="Editar" @click="openEditor(camp)"><EditIcon class="w-3.5 h-3.5" /></button>
            <button class="p-1.5 text-text-muted hover:text-status-error hover:bg-bg-elevated rounded-lg transition-all" title="Excluir" @click="deleteCamp(camp.id)"><TrashIcon class="w-3.5 h-3.5" /></button>
          </div>
        </div>

        <!-- Progress bar for sent -->
        <div v-if="camp.status === 'sent'" class="mt-4 pt-4 border-t border-border-subtle">
          <div class="flex items-center gap-2 mb-1.5">
            <span class="text-text-muted text-xs">Taxa de abertura</span>
            <span class="text-brand-neon text-xs font-medium ml-auto">{{ pct(camp.open_count, camp.recipient_count) }}</span>
          </div>
          <div class="h-1.5 bg-bg-elevated rounded-full overflow-hidden">
            <div class="h-full bg-brand-neon rounded-full transition-all duration-700" :style="{ width: pct(camp.open_count, camp.recipient_count) }" />
          </div>
        </div>
      </div>
    </div>

    <!-- Campaign Editor Modal -->
    <Teleport to="body">
      <div v-if="showEditor" class="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50 p-4" @click.self="showEditor = false">
        <div class="card w-full max-w-2xl max-h-[90vh] overflow-y-auto animate-fade-in">
          <div class="flex items-center justify-between p-6 border-b border-border-subtle sticky top-0 bg-bg-card z-10">
            <h3 class="text-text-primary font-semibold text-lg">{{ editingCamp ? 'Editar Campanha' : 'Nova Campanha' }}</h3>
            <button class="text-text-muted hover:text-text-primary" @click="showEditor = false"><XIcon class="w-5 h-5" /></button>
          </div>

          <div class="p-6 space-y-5">
            <div>
              <label class="block text-text-secondary text-sm font-medium mb-1.5">Nome da campanha *</label>
              <input v-model="campForm.name" type="text" placeholder="Ex: Newsletter Maio 2026" class="input-dark" />
            </div>
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block text-text-secondary text-sm font-medium mb-1.5">Nome do remetente</label>
                <input v-model="campForm.from_name" type="text" placeholder="Acme Corp" class="input-dark" />
              </div>
              <div>
                <label class="block text-text-secondary text-sm font-medium mb-1.5">E-mail remetente</label>
                <input v-model="campForm.from_email" type="email" placeholder="noreply@acme.com" class="input-dark" />
              </div>
            </div>
            <div>
              <label class="block text-text-secondary text-sm font-medium mb-1.5">Assunto do e-mail *</label>
              <input v-model="campForm.subject" type="text" placeholder="🚀 Novidades de Maio — Confira!" class="input-dark" />
            </div>

            <!-- Segmentação -->
            <div>
              <label class="block text-text-secondary text-sm font-medium mb-2">Segmento de destinatários</label>
              <div class="grid grid-cols-3 gap-2">
                <button v-for="seg in segments" :key="seg.id" :class="['p-3 rounded-xl border text-xs font-medium transition-all text-left', campForm.segment === seg.id ? 'border-brand-neon bg-brand-neon bg-opacity-5 text-brand-neon' : 'border-border-subtle text-text-secondary hover:border-brand-dark-green']" @click="campForm.segment = seg.id">
                  <p class="font-semibold">{{ seg.label }}</p>
                  <p class="text-text-muted mt-0.5">{{ seg.count }} contatos</p>
                </button>
              </div>
            </div>

            <!-- Corpo do e-mail -->
            <div>
              <label class="block text-text-secondary text-sm font-medium mb-2">Conteúdo do e-mail</label>
              <div class="border border-border-subtle rounded-xl overflow-hidden">
                <!-- Toolbar -->
                <div class="flex items-center gap-1 p-2 border-b border-border-subtle bg-bg-elevated">
                  <button v-for="tool in editorTools" :key="tool.label" class="p-1.5 text-text-muted hover:text-text-primary hover:bg-bg-card rounded-lg transition-all" :title="tool.label" @click="applyFormat(tool.cmd)">
                    <component :is="tool.icon" class="w-3.5 h-3.5" />
                  </button>
                </div>
                <textarea v-model="campForm.body_text" rows="8" placeholder="Escreva o conteúdo do seu e-mail aqui..." class="w-full bg-bg-main text-text-primary text-sm p-4 resize-none focus:outline-none" />
              </div>
              <p class="text-text-muted text-xs mt-1">{{ campForm.body_text.length }} caracteres</p>
            </div>

            <!-- Agendamento -->
            <div>
              <label class="block text-text-secondary text-sm font-medium mb-2">Envio</label>
              <div class="grid grid-cols-2 gap-2">
                <button :class="['p-3 rounded-xl border text-sm font-medium transition-all', !campForm.scheduled ? 'border-brand-neon bg-brand-neon bg-opacity-5 text-brand-neon' : 'border-border-subtle text-text-secondary hover:border-brand-dark-green']" @click="campForm.scheduled = false">
                  <SendIcon class="w-4 h-4 inline mr-1.5" />
                  Enviar agora
                </button>
                <button :class="['p-3 rounded-xl border text-sm font-medium transition-all', campForm.scheduled ? 'border-brand-neon bg-brand-neon bg-opacity-5 text-brand-neon' : 'border-border-subtle text-text-secondary hover:border-brand-dark-green']" @click="campForm.scheduled = true">
                  <ClockIcon class="w-4 h-4 inline mr-1.5" />
                  Agendar
                </button>
              </div>
              <div v-if="campForm.scheduled" class="mt-3">
                <input v-model="campForm.scheduled_at" type="datetime-local" class="input-dark" />
              </div>
            </div>
          </div>

          <div class="flex gap-3 p-6 border-t border-border-subtle">
            <button class="btn-ghost flex-1" @click="saveDraft">Salvar rascunho</button>
            <button class="btn-neon flex-1" :disabled="!campForm.name || !campForm.subject" @click="sendCampaign">
              <SendIcon class="w-4 h-4 mr-1.5" />
              {{ campForm.scheduled ? 'Agendar envio' : 'Enviar agora' }}
            </button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import {
  PlusIcon, UsersIcon, CalendarIcon, ClockIcon, SendIcon, EditIcon, TrashIcon,
  CopyIcon, XIcon, MailIcon, CheckCircleIcon, PauseCircleIcon, AlertCircleIcon,
  BoldIcon, ItalicIcon, LinkIcon, ListIcon,
} from 'lucide-vue-next'
import dayjs from 'dayjs'

definePageMeta({ layout: 'dashboard' })

const showEditor = ref(false)
const editingCamp = ref<any>(null)

const campForm = reactive({
  name: '', from_name: 'Acme Corp', from_email: 'noreply@acme.com',
  subject: '', body_text: '', segment: 'all', scheduled: false, scheduled_at: '',
})

const segments = [
  { id: 'all', label: 'Todos os contatos', count: 1284 },
  { id: 'leads', label: 'Leads', count: 847 },
  { id: 'clients', label: 'Clientes ativos', count: 312 },
  { id: 'inactive', label: 'Inativos', count: 125 },
  { id: 'vip', label: 'VIP', count: 48 },
  { id: 'whatsapp', label: 'WhatsApp CRM', count: 203 },
]

const editorTools = [
  { label: 'Negrito', cmd: 'bold', icon: BoldIcon },
  { label: 'Itálico', cmd: 'italic', icon: ItalicIcon },
  { label: 'Link', cmd: 'link', icon: LinkIcon },
  { label: 'Lista', cmd: 'list', icon: ListIcon },
]

const campaigns = ref([
  { id: '1', name: 'Newsletter Maio 2026', subject: '🚀 Novidades de Maio — Confira as novidades!', status: 'sent', recipient_count: 1284, open_count: 487, click_count: 142, bounce_count: 23, unsubscribe_count: 8, sent_at: '2026-05-15T10:00:00Z', scheduled_at: null },
  { id: '2', name: 'Promoção Dia das Mães', subject: '💐 Oferta especial para o Dia das Mães', status: 'sent', recipient_count: 847, open_count: 312, click_count: 98, bounce_count: 12, unsubscribe_count: 4, sent_at: '2026-05-10T09:00:00Z', scheduled_at: null },
  { id: '3', name: 'Onboarding Novos Clientes', subject: 'Bem-vindo ao OmniCRM! Veja como começar', status: 'scheduled', recipient_count: 48, open_count: 0, click_count: 0, bounce_count: 0, unsubscribe_count: 0, sent_at: null, scheduled_at: '2026-05-28T08:00:00Z' },
  { id: '4', name: 'Reengajamento Inativos', subject: 'Sentimos sua falta 👋 Volte e ganhe 20% OFF', status: 'draft', recipient_count: 125, open_count: 0, click_count: 0, bounce_count: 0, unsubscribe_count: 0, sent_at: null, scheduled_at: null },
])

const stats = computed(() => [
  { label: 'Campanhas enviadas', value: campaigns.value.filter(c => c.status === 'sent').length, icon: SendIcon, bg: 'bg-brand-neon bg-opacity-10', color: 'text-brand-neon' },
  { label: 'Total enviados', value: campaigns.value.filter(c => c.status === 'sent').reduce((s, c) => s + c.recipient_count, 0).toLocaleString(), icon: MailIcon, bg: 'bg-status-info bg-opacity-10', color: 'text-status-info' },
  { label: 'Taxa média abertura', value: '38.4%', icon: CheckCircleIcon, bg: 'bg-status-success bg-opacity-10', color: 'text-status-success' },
  { label: 'Agendadas', value: campaigns.value.filter(c => c.status === 'scheduled').length, icon: ClockIcon, bg: 'bg-status-warning bg-opacity-10', color: 'text-status-warning' },
])

const pct = (n: number, total: number) => total > 0 ? Math.round(n / total * 100) + '%' : '0%'
const formatDate = (d: string) => dayjs(d).format('DD/MM/YYYY HH:mm')

const statusLabel = (s: string) => ({ draft: 'Rascunho', scheduled: 'Agendada', sending: 'Enviando', sent: 'Enviada', paused: 'Pausada', cancelled: 'Cancelada' }[s] || s)
const statusBadge = (s: string) => ({ draft: 'bg-bg-elevated text-text-muted border border-border-subtle', scheduled: 'bg-status-warning bg-opacity-15 text-status-warning border border-status-warning border-opacity-30', sent: 'badge-neon', sending: 'bg-status-info bg-opacity-15 text-status-info border border-status-info border-opacity-30', paused: 'bg-status-error bg-opacity-15 text-status-error border border-status-error border-opacity-30' }[s] || '')
const statusBg = (s: string) => ({ draft: 'bg-bg-elevated', scheduled: 'bg-status-warning bg-opacity-10', sent: 'bg-brand-neon bg-opacity-10', sending: 'bg-status-info bg-opacity-10' }[s] || 'bg-bg-elevated')
const statusColor = (s: string) => ({ draft: 'text-text-muted', scheduled: 'text-status-warning', sent: 'text-brand-neon', sending: 'text-status-info' }[s] || 'text-text-muted')
const statusIcon = (s: string) => ({ draft: EditIcon, scheduled: ClockIcon, sent: CheckCircleIcon, sending: SendIcon, paused: PauseCircleIcon, cancelled: AlertCircleIcon }[s] || MailIcon)

const openEditor = (camp?: any) => {
  editingCamp.value = camp || null
  if (camp) Object.assign(campForm, { name: camp.name, subject: camp.subject, from_name: 'Acme Corp', from_email: 'noreply@acme.com', body_text: '', segment: 'all', scheduled: false, scheduled_at: '' })
  else Object.assign(campForm, { name: '', from_name: 'Acme Corp', from_email: 'noreply@acme.com', subject: '', body_text: '', segment: 'all', scheduled: false, scheduled_at: '' })
  showEditor.value = true
}

const applyFormat = (cmd: string) => {
  if (cmd === 'bold') campForm.body_text += '**texto em negrito**'
  if (cmd === 'italic') campForm.body_text += '_texto em itálico_'
  if (cmd === 'link') campForm.body_text += '[texto do link](https://url.com)'
  if (cmd === 'list') campForm.body_text += '\n• Item 1\n• Item 2\n• Item 3'
}

const saveDraft = () => {
  campaigns.value.unshift({ id: String(Date.now()), ...campForm, status: 'draft', recipient_count: segments.find(s => s.id === campForm.segment)?.count || 0, open_count: 0, click_count: 0, bounce_count: 0, unsubscribe_count: 0, sent_at: null, scheduled_at: campForm.scheduled_at || null } as any)
  showEditor.value = false
}

const sendCampaign = () => {
  const status = campForm.scheduled ? 'scheduled' : 'sent'
  campaigns.value.unshift({ id: String(Date.now()), ...campForm, status, recipient_count: segments.find(s => s.id === campForm.segment)?.count || 0, open_count: 0, click_count: 0, bounce_count: 0, unsubscribe_count: 0, sent_at: status === 'sent' ? new Date().toISOString() : null, scheduled_at: campForm.scheduled_at || null } as any)
  showEditor.value = false
}

const duplicateCamp = (camp: any) => {
  campaigns.value.unshift({ ...camp, id: String(Date.now()), name: camp.name + ' (cópia)', status: 'draft', sent_at: null, open_count: 0, click_count: 0, bounce_count: 0, unsubscribe_count: 0 })
}

const deleteCamp = (id: string) => { campaigns.value = campaigns.value.filter(c => c.id !== id) }
</script>
