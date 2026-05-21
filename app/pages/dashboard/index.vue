<template>
  <div class="p-6 space-y-6 animate-fade-in">
    <!-- Header -->
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-text-primary font-bold text-2xl">
          Bom dia, <span class="text-gradient-neon">{{ firstName }}</span> 👋
        </h1>
        <p class="text-text-secondary text-sm mt-1">Aqui está o resumo de hoje — {{ today }}</p>
      </div>
      <div class="flex items-center gap-2">
        <span class="badge-neon">
          <span class="w-1.5 h-1.5 bg-brand-neon rounded-full animate-pulse" />
          Live
        </span>
      </div>
    </div>

    <!-- KPI Cards -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <div v-for="kpi in kpis" :key="kpi.label" class="card p-5 hover:border-brand-dark-green transition-all duration-200">
        <div class="flex items-start justify-between mb-3">
          <div :class="['p-2 rounded-xl', kpi.bgColor]">
            <component :is="kpi.icon" :class="['w-5 h-5', kpi.iconColor]" />
          </div>
          <span :class="['text-xs font-medium', kpi.trend > 0 ? 'text-status-success' : 'text-status-error']">
            {{ kpi.trend > 0 ? '+' : '' }}{{ kpi.trend }}%
          </span>
        </div>
        <p class="text-text-primary font-bold text-2xl">{{ kpi.value }}</p>
        <p class="text-text-muted text-xs mt-0.5">{{ kpi.label }}</p>
      </div>
    </div>

    <!-- Main Grid -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <!-- Recent Conversations -->
      <div class="lg:col-span-2 card p-5">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-text-primary font-semibold">Conversas Recentes</h2>
          <NuxtLink to="/dashboard/inbox" class="text-brand-neon text-sm hover:underline">Ver todas →</NuxtLink>
        </div>
        <div class="space-y-3">
          <div
            v-for="conv in recentConversations"
            :key="conv.id"
            class="flex items-center gap-3 p-3 bg-bg-elevated rounded-xl hover:border hover:border-brand-dark-green cursor-pointer transition-all"
            @click="navigateTo('/dashboard/inbox')"
          >
            <div class="relative flex-shrink-0">
              <div class="w-10 h-10 rounded-full bg-bg-card flex items-center justify-center border border-border-subtle">
                <span class="text-text-secondary text-sm font-medium">{{ conv.initials }}</span>
              </div>
              <div :class="['absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full flex items-center justify-center', channelBg(conv.channel)]">
                <component :is="channelIcon(conv.channel)" class="w-2.5 h-2.5 text-white" />
              </div>
            </div>
            <div class="flex-1 min-w-0">
              <div class="flex items-center justify-between">
                <p class="text-text-primary text-sm font-medium truncate">{{ conv.name }}</p>
                <span class="text-text-muted text-xs flex-shrink-0 ml-2">{{ conv.time }}</span>
              </div>
              <p class="text-text-muted text-xs truncate">{{ conv.preview }}</p>
            </div>
            <div v-if="conv.unread" class="w-2 h-2 bg-brand-neon rounded-full flex-shrink-0" />
          </div>
        </div>
      </div>

      <!-- Right Column -->
      <div class="space-y-4">
        <!-- Channel Distribution -->
        <div class="card p-5">
          <h2 class="text-text-primary font-semibold mb-4">Canais Ativos</h2>
          <div class="space-y-3">
            <div v-for="ch in channelStats" :key="ch.name" class="flex items-center gap-3">
              <div :class="['w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0', ch.bg]">
                <component :is="ch.icon" class="w-4 h-4 text-white" />
              </div>
              <div class="flex-1 min-w-0">
                <div class="flex items-center justify-between mb-1">
                  <span class="text-text-secondary text-xs">{{ ch.name }}</span>
                  <span class="text-text-primary text-xs font-medium">{{ ch.count }}</span>
                </div>
                <div class="h-1.5 bg-bg-elevated rounded-full overflow-hidden">
                  <div
                    :class="['h-full rounded-full transition-all duration-700', ch.barColor]"
                    :style="{ width: ch.pct + '%' }"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Roadmap Quick View -->
        <div class="card p-5">
          <div class="flex items-center justify-between mb-4">
            <h2 class="text-text-primary font-semibold">Roadmap</h2>
            <NuxtLink to="/dashboard/roadmap" class="text-brand-neon text-sm hover:underline">Ver →</NuxtLink>
          </div>
          <div class="space-y-2">
            <div
              v-for="item in roadmapPreview"
              :key="item.id"
              class="flex items-center gap-3 p-2.5 bg-bg-elevated rounded-xl"
            >
              <div :class="['w-2 h-2 rounded-full flex-shrink-0', statusDot(item.status)]" />
              <p class="text-text-secondary text-xs truncate flex-1">{{ item.title }}</p>
              <span :class="['badge text-xs', statusBadge(item.status)]">{{ statusLabel(item.status) }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  MessageSquareIcon,
  UsersIcon,
  ZapIcon,
  TrendingUpIcon,
  FacebookIcon,
  InstagramIcon,
  MailIcon,
  StarIcon,
} from 'lucide-vue-next'
import dayjs from 'dayjs'
import 'dayjs/locale/pt-br'

definePageMeta({ layout: 'dashboard' })

dayjs.locale('pt-br')

const { currentUser } = useTenant()
const { fetchRoadmap, roadmapItems } = useRoadmap()

const firstName = computed(() => currentUser.value?.full_name?.split(' ')[0] || 'Usuário')
const today = computed(() => dayjs().format('dddd, D [de] MMMM'))

const kpis = [
  { label: 'Mensagens Hoje', value: '142', trend: 12, icon: MessageSquareIcon, bgColor: 'bg-brand-neon bg-opacity-10', iconColor: 'text-brand-neon' },
  { label: 'Contatos Ativos', value: '1.2k', trend: 8, icon: UsersIcon, bgColor: 'bg-status-info bg-opacity-10', iconColor: 'text-status-info' },
  { label: 'Integrações', value: '4', trend: 0, icon: ZapIcon, bgColor: 'bg-status-warning bg-opacity-10', iconColor: 'text-status-warning' },
  { label: 'Taxa Resposta', value: '94%', trend: 3, icon: TrendingUpIcon, bgColor: 'bg-status-success bg-opacity-10', iconColor: 'text-status-success' },
]

const recentConversations = [
  { id: 1, name: 'Maria Santos', initials: 'MS', channel: 'instagram', preview: 'Olá, gostaria de saber mais sobre...', time: '2m', unread: true },
  { id: 2, name: 'João Oliveira', initials: 'JO', channel: 'facebook', preview: 'Quando vocês abrem amanhã?', time: '15m', unread: true },
  { id: 3, name: 'Ana Costa', initials: 'AC', channel: 'email', preview: 'Re: Proposta comercial - Segue em anexo...', time: '1h', unread: false },
  { id: 4, name: 'Carlos Lima', initials: 'CL', channel: 'google', preview: 'Excelente atendimento! Recomendo muito.', time: '2h', unread: false },
  { id: 5, name: 'Fernanda Rocha', initials: 'FR', channel: 'instagram', preview: 'Vocês fazem entrega para SP?', time: '3h', unread: false },
]

const channelStats = [
  { name: 'Instagram', count: 58, pct: 75, bg: 'bg-channel-instagram', barColor: 'bg-channel-instagram', icon: InstagramIcon },
  { name: 'Facebook', count: 34, pct: 44, bg: 'bg-channel-facebook', barColor: 'bg-channel-facebook', icon: FacebookIcon },
  { name: 'E-mail', count: 28, pct: 36, bg: 'bg-channel-email', barColor: 'bg-channel-email', icon: MailIcon },
  { name: 'Google', count: 22, pct: 28, bg: 'bg-channel-google', barColor: 'bg-channel-google', icon: StarIcon },
]

const roadmapPreview = computed(() => roadmapItems.value.slice(0, 4))

const channelIcon = (channel: string) => {
  const map: Record<string, any> = {
    instagram: InstagramIcon,
    facebook: FacebookIcon,
    email: MailIcon,
    google: StarIcon,
  }
  return map[channel] || MessageSquareIcon
}

const channelBg = (channel: string) => {
  const map: Record<string, string> = {
    instagram: 'bg-channel-instagram',
    facebook: 'bg-channel-facebook',
    email: 'bg-channel-email',
    google: 'bg-channel-google',
  }
  return map[channel] || 'bg-bg-elevated'
}

const statusDot = (status: string) => {
  const map: Record<string, string> = {
    backlog: 'bg-text-muted',
    planned: 'bg-status-info',
    in_progress: 'bg-status-warning',
    in_review: 'bg-brand-neon',
    completed: 'bg-status-success',
  }
  return map[status] || 'bg-text-muted'
}

const statusBadge = (status: string) => {
  const map: Record<string, string> = {
    backlog: 'bg-bg-card text-text-muted border border-border-subtle',
    planned: 'bg-status-info bg-opacity-15 text-status-info border border-status-info border-opacity-30',
    in_progress: 'bg-status-warning bg-opacity-15 text-status-warning border border-status-warning border-opacity-30',
    completed: 'bg-status-success bg-opacity-15 text-status-success border border-status-success border-opacity-30',
  }
  return map[status] || 'bg-bg-card text-text-muted'
}

const statusLabel = (status: string) => {
  const map: Record<string, string> = {
    backlog: 'Backlog',
    planned: 'Planejado',
    in_progress: 'Em Progresso',
    in_review: 'Em Revisão',
    completed: 'Concluído',
  }
  return map[status] || status
}

onMounted(() => {
  fetchRoadmap()
})
</script>
