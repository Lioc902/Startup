<template>
  <div class="p-6 space-y-6 animate-fade-in">
    <!-- Header -->
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-text-primary font-bold text-2xl">Central de Integrações</h1>
        <p class="text-text-secondary text-sm mt-1">Conecte seus canais de comunicação em um só lugar</p>
      </div>
      <div class="flex items-center gap-2">
        <span class="badge-neon">
          {{ activeIntegrations }} / {{ integrationCards.length }} ativos
        </span>
      </div>
    </div>

    <!-- Status Banner -->
    <div class="card p-4 border-brand-dark-green border-opacity-50 bg-brand-neon bg-opacity-5">
      <div class="flex items-center gap-3">
        <div class="w-8 h-8 rounded-lg bg-brand-neon bg-opacity-20 flex items-center justify-center">
          <ZapIcon class="w-4 h-4 text-brand-neon" />
        </div>
        <div>
          <p class="text-text-primary text-sm font-medium">Webhooks configurados e prontos</p>
          <p class="text-text-muted text-xs">Endpoint: <code class="text-brand-neon">{{ webhookBase }}/api/webhook/receive</code></p>
        </div>
        <button class="ml-auto btn-neon-outline text-xs py-1.5 px-3" @click="copyWebhook">
          <CopyIcon class="w-3.5 h-3.5 mr-1" />
          Copiar URL
        </button>
      </div>
    </div>

    <!-- Integration Cards Grid -->
    <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
      <div
        v-for="integration in integrationCards"
        :key="integration.id"
        class="card p-5 border hover:shadow-card-hover transition-all duration-200 group"
        :class="integration.connected ? 'border-brand-dark-green border-opacity-50' : 'border-border-subtle'"
      >
        <!-- Card Header -->
        <div class="flex items-start justify-between mb-4">
          <div class="flex items-center gap-3">
            <div :class="['w-12 h-12 rounded-2xl flex items-center justify-center shadow-card', integration.bg]">
              <component :is="integration.icon" class="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 class="text-text-primary font-semibold text-sm">{{ integration.name }}</h3>
              <p class="text-text-muted text-xs">{{ integration.description }}</p>
            </div>
          </div>
          <!-- Status indicator -->
          <div :class="['flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-medium', integration.connected ? 'bg-status-success bg-opacity-15 text-status-success' : 'bg-bg-elevated text-text-muted']">
            <span :class="['w-1.5 h-1.5 rounded-full', integration.connected ? 'bg-status-success animate-pulse' : 'bg-text-muted']" />
            {{ integration.connected ? 'Conectado' : 'Desconectado' }}
          </div>
        </div>

        <!-- Connected info -->
        <div v-if="integration.connected && integration.pageInfo" class="mb-4 p-3 bg-bg-elevated rounded-xl">
          <div class="flex items-center gap-2">
            <div class="w-6 h-6 rounded-full bg-bg-card border border-border-subtle flex items-center justify-center">
              <component :is="integration.icon" class="w-3 h-3 text-text-muted" />
            </div>
            <div>
              <p class="text-text-primary text-xs font-medium">{{ integration.pageInfo.name }}</p>
              <p class="text-text-muted text-xs">{{ integration.pageInfo.followers }} seguidores</p>
            </div>
            <div class="ml-auto">
              <span class="badge-neon text-xs">{{ integration.pageInfo.messages }} msgs hoje</span>
            </div>
          </div>
        </div>

        <!-- Features list -->
        <div class="mb-4 space-y-1.5">
          <div v-for="feature in integration.features" :key="feature" class="flex items-center gap-2">
            <CheckCircleIcon class="w-3.5 h-3.5 text-brand-neon flex-shrink-0" />
            <span class="text-text-muted text-xs">{{ feature }}</span>
          </div>
        </div>

        <!-- Actions -->
        <div class="flex items-center gap-2 pt-3 border-t border-border-subtle">
          <button
            v-if="!integration.connected"
            class="btn-neon flex-1 text-sm py-2"
            @click="openConnectModal(integration)"
          >
            <PlusIcon class="w-4 h-4 mr-1.5" />
            Conectar
          </button>
          <template v-else>
            <button class="btn-ghost flex-1 text-sm py-2" @click="openConfigModal(integration)">
              <SettingsIcon class="w-4 h-4 mr-1.5" />
              Configurar
            </button>
            <button class="p-2 text-status-error hover:bg-status-error hover:bg-opacity-10 rounded-xl transition-all" @click="disconnectIntegration(integration.id)">
              <TrashIcon class="w-4 h-4" />
            </button>
          </template>
        </div>
      </div>
    </div>

    <!-- Connect Modal -->
    <Teleport to="body">
      <div v-if="showConnectModal" class="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4" @click.self="showConnectModal = false">
        <div class="card w-full max-w-md p-6 animate-fade-in">
          <div class="flex items-center justify-between mb-5">
            <div class="flex items-center gap-3">
              <div :class="['w-10 h-10 rounded-xl flex items-center justify-center', selectedIntegration?.bg]">
                <component :is="selectedIntegration?.icon" class="w-5 h-5 text-white" />
              </div>
              <h3 class="text-text-primary font-semibold">Conectar {{ selectedIntegration?.name }}</h3>
            </div>
            <button class="text-text-muted hover:text-text-primary" @click="showConnectModal = false">
              <XIcon class="w-5 h-5" />
            </button>
          </div>

          <div class="space-y-4">
            <div v-for="field in selectedIntegration?.fields" :key="field.key">
              <label class="block text-text-secondary text-sm font-medium mb-1.5">{{ field.label }}</label>
              <input
                v-model="connectForm[field.key]"
                :type="field.type || 'text'"
                :placeholder="field.placeholder"
                class="input-dark"
              />
              <p v-if="field.hint" class="text-text-muted text-xs mt-1">{{ field.hint }}</p>
            </div>
          </div>

          <div class="flex gap-3 mt-6">
            <button class="btn-ghost flex-1" @click="showConnectModal = false">Cancelar</button>
            <button class="btn-neon flex-1" :disabled="connectLoading" @click="saveIntegration">
              <LoaderIcon v-if="connectLoading" class="w-4 h-4 animate-spin mr-2" />
              {{ connectLoading ? 'Conectando...' : 'Salvar Conexão' }}
            </button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import {
  ZapIcon,
  CheckCircleIcon,
  PlusIcon,
  SettingsIcon,
  TrashIcon,
  CopyIcon,
  XIcon,
  LoaderIcon,
  FacebookIcon,
  InstagramIcon,
  MailIcon,
  StarIcon,
} from 'lucide-vue-next'

definePageMeta({ layout: 'dashboard' })

const config = useRuntimeConfig()
const supabase = useSupabaseClient()
const { tenantId } = useTenant()

const webhookBase = computed(() => config.public.appUrl || 'https://omnicrm.pages.dev')
const showConnectModal = ref(false)
const selectedIntegration = ref<any>(null)
const connectForm = ref<Record<string, string>>({})
const connectLoading = ref(false)

const integrationCards = ref([
  {
    id: 'facebook',
    name: 'Facebook',
    description: 'Mensagens e comentários',
    bg: 'bg-channel-facebook',
    icon: FacebookIcon,
    connected: false,
    pageInfo: null,
    features: ['Mensagens diretas', 'Comentários em posts', 'Notificações em tempo real'],
    fields: [
      { key: 'page_id', label: 'Page ID', placeholder: '123456789', hint: 'Encontre em Configurações da Página' },
      { key: 'access_token', label: 'Access Token', type: 'password', placeholder: 'EAABsbCS...', hint: 'Token de acesso da página do Facebook' },
    ],
  },
  {
    id: 'instagram',
    name: 'Instagram',
    description: 'DMs e comentários',
    bg: 'bg-channel-instagram',
    icon: InstagramIcon,
    connected: true,
    pageInfo: { name: '@minha_empresa', followers: '12.4k', messages: 24 },
    features: ['Mensagens diretas', 'Comentários', 'Menções e stories'],
    fields: [
      { key: 'instagram_id', label: 'Instagram Business ID', placeholder: '17841400...', hint: 'ID da conta Business do Instagram' },
      { key: 'access_token', label: 'Access Token', type: 'password', placeholder: 'EAABsbCS...' },
    ],
  },
  {
    id: 'google_business',
    name: 'Google Meu Negócio',
    description: 'Avaliações e mensagens',
    bg: 'bg-channel-google',
    icon: StarIcon,
    connected: false,
    pageInfo: null,
    features: ['Responder avaliações', 'Mensagens do perfil', 'Perguntas e respostas'],
    fields: [
      { key: 'location_id', label: 'Location ID', placeholder: 'accounts/123/locations/456' },
      { key: 'oauth_token', label: 'OAuth Token', type: 'password', placeholder: 'ya29.a0...' },
    ],
  },
  {
    id: 'email_imap',
    name: 'E-mail (IMAP/SMTP)',
    description: 'Caixa de entrada unificada',
    bg: 'bg-channel-email',
    icon: MailIcon,
    connected: false,
    pageInfo: null,
    features: ['Receber e-mails (IMAP)', 'Enviar respostas (SMTP)', 'Suporte a múltiplas contas'],
    fields: [
      { key: 'email', label: 'E-mail', type: 'email', placeholder: 'contato@empresa.com' },
      { key: 'imap_host', label: 'Servidor IMAP', placeholder: 'imap.gmail.com' },
      { key: 'smtp_host', label: 'Servidor SMTP', placeholder: 'smtp.gmail.com' },
      { key: 'password', label: 'Senha / App Password', type: 'password', placeholder: '••••••••', hint: 'Use uma senha de app para Gmail' },
    ],
  },
])

const activeIntegrations = computed(() => integrationCards.value.filter(i => i.connected).length)

const copyWebhook = () => {
  navigator.clipboard.writeText(`${webhookBase.value}/api/webhook/receive`)
}

const openConnectModal = (integration: any) => {
  selectedIntegration.value = integration
  connectForm.value = {}
  showConnectModal.value = true
}

const openConfigModal = (integration: any) => {
  selectedIntegration.value = integration
  showConnectModal.value = true
}

const saveIntegration = async () => {
  if (!tenantId.value || !selectedIntegration.value) return
  connectLoading.value = true
  try {
    const { error } = await supabase.from('integrations').upsert({
      tenant_id: tenantId.value,
      channel: selectedIntegration.value.id,
      name: selectedIntegration.value.name,
      is_active: true,
      credentials: connectForm.value,
      updated_at: new Date().toISOString(),
    })
    if (error) throw error

    const card = integrationCards.value.find(i => i.id === selectedIntegration.value.id)
    if (card) card.connected = true
    showConnectModal.value = false
  } catch (err) {
    console.error('Failed to save integration:', err)
  } finally {
    connectLoading.value = false
  }
}

const disconnectIntegration = async (id: string) => {
  if (!tenantId.value) return
  await supabase.from('integrations').update({ is_active: false }).eq('tenant_id', tenantId.value).eq('channel', id)
  const card = integrationCards.value.find(i => i.id === id)
  if (card) { card.connected = false; card.pageInfo = null }
}
</script>
