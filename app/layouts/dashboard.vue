<template>
  <div class="flex h-screen bg-bg-main overflow-hidden font-sans">
    <!-- Sidebar -->
    <aside
      :class="[
        'flex flex-col bg-bg-card border-r border-border-subtle transition-all duration-300 z-30',
        sidebarCollapsed ? 'w-16' : 'w-64'
      ]"
    >
      <!-- Logo -->
      <div class="flex items-center gap-3 px-4 py-5 border-b border-border-subtle">
        <div class="flex-shrink-0 w-8 h-8 rounded-lg bg-gradient-neon flex items-center justify-center shadow-neon-sm">
          <span class="text-bg-main font-black text-sm">O</span>
        </div>
        <Transition name="fade">
          <div v-if="!sidebarCollapsed" class="overflow-hidden">
            <p class="text-text-primary font-bold text-sm leading-tight">OmniCRM</p>
            <p class="text-text-muted text-xs">{{ tenant?.name || 'Carregando...' }}</p>
          </div>
        </Transition>
        <button
          class="ml-auto text-text-muted hover:text-brand-neon transition-colors"
          @click="sidebarCollapsed = !sidebarCollapsed"
        >
          <ChevronLeftIcon v-if="!sidebarCollapsed" class="w-4 h-4" />
          <ChevronRightIcon v-else class="w-4 h-4" />
        </button>
      </div>

      <!-- Navigation -->
      <nav class="flex-1 px-2 py-4 space-y-1 overflow-y-auto">
        <div v-for="section in navSections" :key="section.label">
          <p
            v-if="!sidebarCollapsed"
            class="text-text-muted text-xs font-semibold uppercase tracking-wider px-3 py-2"
          >
            {{ section.label }}
          </p>
          <div v-else class="border-t border-border-subtle my-2" />

          <NuxtLink
            v-for="item in section.items"
            :key="item.to"
            :to="item.to"
            class="nav-item group"
            :class="{ 'nav-item-active': $route.path === item.to }"
            :title="sidebarCollapsed ? item.label : ''"
          >
            <component :is="item.icon" class="w-5 h-5 flex-shrink-0" />
            <Transition name="fade">
              <span v-if="!sidebarCollapsed" class="truncate">{{ item.label }}</span>
            </Transition>
            <Transition name="fade">
              <span
                v-if="!sidebarCollapsed && item.badge"
                class="ml-auto badge-neon text-xs"
              >
                {{ item.badge }}
              </span>
            </Transition>
          </NuxtLink>
        </div>
      </nav>

      <!-- User Profile -->
      <div class="border-t border-border-subtle p-3">
        <div class="flex items-center gap-3">
          <div class="w-8 h-8 rounded-full bg-brand-dark-green flex items-center justify-center flex-shrink-0">
            <span class="text-brand-neon text-xs font-bold">
              {{ userInitials }}
            </span>
          </div>
          <Transition name="fade">
            <div v-if="!sidebarCollapsed" class="flex-1 min-w-0">
              <p class="text-text-primary text-sm font-medium truncate">{{ currentUser?.full_name || 'Usuário' }}</p>
              <p class="text-text-muted text-xs truncate">{{ currentUser?.role || 'agent' }}</p>
            </div>
          </Transition>
          <Transition name="fade">
            <button
              v-if="!sidebarCollapsed"
              class="text-text-muted hover:text-status-error transition-colors"
              title="Sair"
              @click="signOut"
            >
              <LogOutIcon class="w-4 h-4" />
            </button>
          </Transition>
        </div>
      </div>
    </aside>

    <!-- Main Content -->
    <div class="flex-1 flex flex-col min-w-0 overflow-hidden">
      <!-- Top Bar -->
      <header class="flex items-center gap-4 px-6 py-4 border-b border-border-subtle bg-bg-card">
        <div class="flex-1">
          <slot name="header-title">
            <h1 class="text-text-primary font-semibold text-lg">Dashboard</h1>
          </slot>
        </div>
        <div class="flex items-center gap-3">
          <!-- Notifications -->
          <button class="relative p-2 text-text-muted hover:text-brand-neon hover:bg-bg-elevated rounded-xl transition-all">
            <BellIcon class="w-5 h-5" />
            <span class="absolute top-1.5 right-1.5 w-2 h-2 bg-brand-neon rounded-full animate-pulse-neon" />
          </button>
          <!-- Settings -->
          <NuxtLink
            to="/dashboard/settings"
            class="p-2 text-text-muted hover:text-brand-neon hover:bg-bg-elevated rounded-xl transition-all"
          >
            <SettingsIcon class="w-5 h-5" />
          </NuxtLink>
        </div>
      </header>

      <!-- Page Content -->
      <main class="flex-1 overflow-auto">
        <slot />
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  MessageSquareIcon,
  LayoutDashboardIcon,
  ZapIcon,
  MapIcon,
  MessageCircleIcon,
  SettingsIcon,
  BellIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  LogOutIcon,
  BarChart3Icon,
  UsersIcon,
  DollarSignIcon,
  MailIcon,
} from 'lucide-vue-next'

const supabase = useSupabaseClient()
const { tenant, currentUser, fetchTenant } = useTenant()
const route = useRoute()

const sidebarCollapsed = ref(false)

const userInitials = computed(() => {
  const name = currentUser.value?.full_name || 'U'
  return name.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2)
})

const navSections = computed(() => [
  {
    label: 'Principal',
    items: [
      { to: '/dashboard', label: 'Visão Geral', icon: LayoutDashboardIcon },
      { to: '/dashboard/inbox', label: 'Inbox Omnichannel', icon: MessageSquareIcon, badge: '3' },
      { to: '/dashboard/whatsapp', label: 'WhatsApp CRM', icon: MessageCircleIcon, badge: '4' },
      { to: '/dashboard/analytics', label: 'Analytics', icon: BarChart3Icon },
    ],
  },
  {
    label: 'Produto',
    items: [
      { to: '/dashboard/roadmap', label: 'Roadmap', icon: MapIcon },
      { to: '/dashboard/feedback', label: 'Feedbacks', icon: MessageSquareIcon },
    ],
  },
  {
    label: 'Negócios',
    items: [
      { to: '/dashboard/financial', label: 'Financeiro', icon: DollarSignIcon },
      { to: '/dashboard/email-marketing', label: 'E-mail Marketing', icon: MailIcon },
    ],
  },
  {
    label: 'Administração',
    items: [
      { to: '/dashboard/users', label: 'Usuários', icon: UsersIcon },
      { to: '/dashboard/integrations', label: 'Integrações', icon: ZapIcon },
      { to: '/dashboard/settings', label: 'Configurações', icon: SettingsIcon },
    ],
  },
])

const signOut = async () => {
  await supabase.auth.signOut()
  navigateTo('/auth/login')
}

onMounted(() => {
  fetchTenant()
})
</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.15s ease, transform 0.15s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: translateX(-4px);
}
</style>
