<template>
  <div class="p-6 space-y-6 animate-fade-in">
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-text-primary font-bold text-2xl">Analytics</h1>
        <p class="text-text-secondary text-sm mt-1">Relatórios unificados de todos os canais</p>
      </div>
      <div class="flex items-center gap-2">
        <select class="input-dark text-sm py-2 w-40">
          <option>Últimos 7 dias</option>
          <option>Últimos 30 dias</option>
          <option>Este mês</option>
          <option>Este ano</option>
        </select>
      </div>
    </div>

    <!-- KPI Row -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <div v-for="kpi in kpis" :key="kpi.label" class="card p-5">
        <div class="flex items-center justify-between mb-3">
          <div :class="['p-2 rounded-xl', kpi.bg]">
            <component :is="kpi.icon" :class="['w-4 h-4', kpi.color]" />
          </div>
          <span :class="['text-xs font-semibold', kpi.trend > 0 ? 'text-status-success' : 'text-status-error']">
            {{ kpi.trend > 0 ? '↑' : '↓' }} {{ Math.abs(kpi.trend) }}%
          </span>
        </div>
        <p class="text-text-primary font-bold text-2xl">{{ kpi.value }}</p>
        <p class="text-text-muted text-xs mt-0.5">{{ kpi.label }}</p>
      </div>
    </div>

    <!-- Charts Row -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <!-- Volume Chart (simulated bar chart) -->
      <div class="card p-5">
        <h3 class="text-text-primary font-semibold mb-4">Volume de Mensagens (7 dias)</h3>
        <div class="flex items-end gap-2 h-40">
          <div
            v-for="(day, i) in volumeData"
            :key="i"
            class="flex-1 flex flex-col items-center gap-1"
          >
            <div
              class="w-full rounded-t-lg bg-brand-neon bg-opacity-80 hover:bg-opacity-100 transition-all cursor-pointer relative group"
              :style="{ height: (day.value / maxVolume * 100) + '%' }"
            >
              <div class="absolute -top-7 left-1/2 -translate-x-1/2 bg-bg-card border border-border-subtle text-text-primary text-xs px-2 py-1 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                {{ day.value }} msgs
              </div>
            </div>
            <span class="text-text-muted text-xs">{{ day.label }}</span>
          </div>
        </div>
      </div>

      <!-- Channel Breakdown -->
      <div class="card p-5">
        <h3 class="text-text-primary font-semibold mb-4">Distribuição por Canal</h3>
        <div class="space-y-4">
          <div v-for="ch in channelBreakdown" :key="ch.name">
            <div class="flex items-center justify-between mb-1.5">
              <div class="flex items-center gap-2">
                <div :class="['w-3 h-3 rounded-full', ch.dot]" />
                <span class="text-text-secondary text-sm">{{ ch.name }}</span>
              </div>
              <div class="flex items-center gap-3">
                <span class="text-text-primary text-sm font-medium">{{ ch.count }}</span>
                <span class="text-text-muted text-xs w-8 text-right">{{ ch.pct }}%</span>
              </div>
            </div>
            <div class="h-2 bg-bg-elevated rounded-full overflow-hidden">
              <div :class="['h-full rounded-full transition-all duration-700', ch.bar]" :style="{ width: ch.pct + '%' }" />
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Response Time & Agent Performance -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div class="card p-5">
        <h3 class="text-text-primary font-semibold mb-4">Tempo Médio de Resposta</h3>
        <div class="text-center py-4">
          <p class="text-brand-neon font-black text-5xl text-neon-glow">4.2</p>
          <p class="text-text-muted text-sm mt-1">minutos</p>
          <div class="mt-4 flex items-center justify-center gap-1.5">
            <span class="w-2 h-2 bg-status-success rounded-full" />
            <span class="text-status-success text-xs font-medium">↓ 18% vs semana passada</span>
          </div>
        </div>
        <div class="space-y-2 mt-4">
          <div v-for="ch in responseByChannel" :key="ch.name" class="flex items-center justify-between">
            <span class="text-text-muted text-xs">{{ ch.name }}</span>
            <span class="text-text-secondary text-xs font-medium">{{ ch.time }}</span>
          </div>
        </div>
      </div>

      <div class="lg:col-span-2 card p-5">
        <h3 class="text-text-primary font-semibold mb-4">Satisfação dos Clientes</h3>
        <div class="grid grid-cols-3 gap-4 mb-4">
          <div v-for="rating in satisfactionRatings" :key="rating.label" class="text-center p-3 bg-bg-elevated rounded-xl">
            <p :class="['font-bold text-2xl', rating.color]">{{ rating.value }}%</p>
            <p class="text-text-muted text-xs mt-0.5">{{ rating.label }}</p>
          </div>
        </div>
        <div class="space-y-2">
          <div v-for="item in topTopics" :key="item.topic" class="flex items-center gap-3 p-2.5 bg-bg-elevated rounded-xl">
            <span class="text-text-muted text-xs w-4">{{ item.rank }}</span>
            <span class="text-text-secondary text-sm flex-1">{{ item.topic }}</span>
            <span class="badge-neon text-xs">{{ item.count }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { MessageSquareIcon, UsersIcon, ClockIcon, StarIcon } from 'lucide-vue-next'

definePageMeta({ layout: 'dashboard' })

const kpis = [
  { label: 'Total de Mensagens', value: '3.842', trend: 12, icon: MessageSquareIcon, bg: 'bg-brand-neon bg-opacity-10', color: 'text-brand-neon' },
  { label: 'Novos Contatos', value: '284', trend: 8, icon: UsersIcon, bg: 'bg-status-info bg-opacity-10', color: 'text-status-info' },
  { label: 'Tempo Médio', value: '4.2m', trend: -18, icon: ClockIcon, bg: 'bg-status-warning bg-opacity-10', color: 'text-status-warning' },
  { label: 'Satisfação', value: '94%', trend: 3, icon: StarIcon, bg: 'bg-status-success bg-opacity-10', color: 'text-status-success' },
]

const volumeData = [
  { label: 'Seg', value: 420 },
  { label: 'Ter', value: 380 },
  { label: 'Qua', value: 510 },
  { label: 'Qui', value: 490 },
  { label: 'Sex', value: 620 },
  { label: 'Sáb', value: 280 },
  { label: 'Dom', value: 142 },
]

const maxVolume = computed(() => Math.max(...volumeData.map(d => d.value)))

const channelBreakdown = [
  { name: 'Instagram', count: 1420, pct: 37, dot: 'bg-channel-instagram', bar: 'bg-channel-instagram' },
  { name: 'Facebook', count: 980, pct: 26, dot: 'bg-channel-facebook', bar: 'bg-channel-facebook' },
  { name: 'E-mail', count: 840, pct: 22, dot: 'bg-channel-email', bar: 'bg-channel-email' },
  { name: 'Google', count: 602, pct: 15, dot: 'bg-channel-google', bar: 'bg-channel-google' },
]

const responseByChannel = [
  { name: 'Instagram', time: '2.1 min' },
  { name: 'Facebook', time: '3.8 min' },
  { name: 'E-mail', time: '8.4 min' },
  { name: 'Google', time: '5.2 min' },
]

const satisfactionRatings = [
  { label: 'Positivo', value: 78, color: 'text-status-success' },
  { label: 'Neutro', value: 16, color: 'text-status-warning' },
  { label: 'Negativo', value: 6, color: 'text-status-error' },
]

const topTopics = [
  { rank: '1', topic: 'Horário de funcionamento', count: 142 },
  { rank: '2', topic: 'Preços e promoções', count: 98 },
  { rank: '3', topic: 'Entrega e frete', count: 87 },
  { rank: '4', topic: 'Suporte técnico', count: 64 },
  { rank: '5', topic: 'Cancelamento', count: 41 },
]
</script>
