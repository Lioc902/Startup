<template>
  <div class="p-6 space-y-6 animate-fade-in">
    <!-- Header -->
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-text-primary font-bold text-2xl">Gestão de Usuários</h1>
        <p class="text-text-secondary text-sm mt-1">Gerencie a equipe e permissões de acesso</p>
      </div>
      <button class="btn-neon text-sm" @click="openModal()">
        <UserPlusIcon class="w-4 h-4 mr-1.5" />
        Convidar Usuário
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

    <!-- Search + Filter -->
    <div class="flex items-center gap-3">
      <div class="relative flex-1 max-w-sm">
        <SearchIcon class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
        <input v-model="search" type="text" placeholder="Buscar usuário..." class="input-dark pl-9 text-sm" />
      </div>
      <select v-model="filterRole" class="input-dark text-sm py-2.5 w-40">
        <option value="">Todos os cargos</option>
        <option value="owner">Owner</option>
        <option value="admin">Admin</option>
        <option value="agent">Agente</option>
        <option value="viewer">Viewer</option>
      </select>
      <select v-model="filterStatus" class="input-dark text-sm py-2.5 w-36">
        <option value="">Todos</option>
        <option value="active">Ativos</option>
        <option value="inactive">Inativos</option>
        <option value="pending">Pendentes</option>
      </select>
    </div>

    <!-- Users Table -->
    <div class="card overflow-hidden">
      <table class="w-full">
        <thead>
          <tr class="border-b border-border-subtle">
            <th class="text-left text-text-muted text-xs font-semibold uppercase tracking-wider px-5 py-3.5">Usuário</th>
            <th class="text-left text-text-muted text-xs font-semibold uppercase tracking-wider px-5 py-3.5">Cargo</th>
            <th class="text-left text-text-muted text-xs font-semibold uppercase tracking-wider px-5 py-3.5 hidden md:table-cell">Canais</th>
            <th class="text-left text-text-muted text-xs font-semibold uppercase tracking-wider px-5 py-3.5 hidden lg:table-cell">Último acesso</th>
            <th class="text-left text-text-muted text-xs font-semibold uppercase tracking-wider px-5 py-3.5">Status</th>
            <th class="px-5 py-3.5" />
          </tr>
        </thead>
        <tbody>
          <tr v-for="user in filteredUsers" :key="user.id" class="border-b border-border-subtle hover:bg-bg-elevated transition-colors group">
            <td class="px-5 py-4">
              <div class="flex items-center gap-3">
                <div :class="['w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0', user.avatarBg]">
                  {{ initials(user.name) }}
                </div>
                <div>
                  <p class="text-text-primary text-sm font-medium">{{ user.name }}</p>
                  <p class="text-text-muted text-xs">{{ user.email }}</p>
                </div>
              </div>
            </td>
            <td class="px-5 py-4">
              <span :class="['badge text-xs', roleBadge(user.role)]">{{ roleLabel(user.role) }}</span>
            </td>
            <td class="px-5 py-4 hidden md:table-cell">
              <div class="flex gap-1">
                <span v-for="ch in user.channels" :key="ch" :class="['w-6 h-6 rounded-lg flex items-center justify-center text-white text-xs', channelBg(ch)]" :title="ch">
                  {{ ch[0].toUpperCase() }}
                </span>
              </div>
            </td>
            <td class="px-5 py-4 hidden lg:table-cell">
              <p class="text-text-secondary text-sm">{{ user.lastSeen }}</p>
            </td>
            <td class="px-5 py-4">
              <span :class="['badge text-xs', statusBadge(user.status)]">
                <span :class="['w-1.5 h-1.5 rounded-full', statusDot(user.status)]" />
                {{ statusLabel(user.status) }}
              </span>
            </td>
            <td class="px-5 py-4">
              <div class="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button class="p-1.5 text-text-muted hover:text-brand-neon hover:bg-bg-card rounded-lg transition-all" title="Editar" @click="openModal(user)">
                  <EditIcon class="w-3.5 h-3.5" />
                </button>
                <button class="p-1.5 text-text-muted hover:text-status-warning hover:bg-bg-card rounded-lg transition-all" :title="user.status === 'active' ? 'Desativar' : 'Ativar'" @click="toggleStatus(user)">
                  <component :is="user.status === 'active' ? PauseIcon : PlayIcon" class="w-3.5 h-3.5" />
                </button>
                <button class="p-1.5 text-text-muted hover:text-status-error hover:bg-bg-card rounded-lg transition-all" title="Remover" @click="removeUser(user.id)">
                  <TrashIcon class="w-3.5 h-3.5" />
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
      <div v-if="filteredUsers.length === 0" class="flex flex-col items-center justify-center py-12 text-center">
        <UsersIcon class="w-10 h-10 text-text-muted mb-3" />
        <p class="text-text-secondary text-sm font-medium">Nenhum usuário encontrado</p>
      </div>
    </div>

    <!-- Pending Invites -->
    <div v-if="pendingInvites.length" class="card p-5">
      <h3 class="text-text-primary font-semibold mb-4 flex items-center gap-2">
        <MailIcon class="w-4 h-4 text-status-warning" />
        Convites Pendentes
        <span class="badge bg-status-warning bg-opacity-15 text-status-warning border border-status-warning border-opacity-30 text-xs">{{ pendingInvites.length }}</span>
      </h3>
      <div class="space-y-2">
        <div v-for="inv in pendingInvites" :key="inv.email" class="flex items-center justify-between p-3 bg-bg-elevated rounded-xl">
          <div class="flex items-center gap-3">
            <div class="w-8 h-8 rounded-full bg-status-warning bg-opacity-20 flex items-center justify-center">
              <MailIcon class="w-4 h-4 text-status-warning" />
            </div>
            <div>
              <p class="text-text-primary text-sm">{{ inv.email }}</p>
              <p class="text-text-muted text-xs">Convidado como {{ roleLabel(inv.role) }} · {{ inv.sentAt }}</p>
            </div>
          </div>
          <div class="flex gap-2">
            <button class="btn-ghost text-xs py-1.5 px-3" @click="resendInvite(inv)">Reenviar</button>
            <button class="p-1.5 text-text-muted hover:text-status-error hover:bg-bg-card rounded-lg transition-all" @click="cancelInvite(inv.email)">
              <XIcon class="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal -->
    <Teleport to="body">
      <div v-if="showModal" class="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4" @click.self="showModal = false">
        <div class="card w-full max-w-lg p-6 animate-fade-in">
          <div class="flex items-center justify-between mb-5">
            <h3 class="text-text-primary font-semibold text-lg">{{ editingUser ? 'Editar Usuário' : 'Convidar Usuário' }}</h3>
            <button class="text-text-muted hover:text-text-primary" @click="showModal = false"><XIcon class="w-5 h-5" /></button>
          </div>
          <div class="space-y-4">
            <div v-if="!editingUser">
              <label class="block text-text-secondary text-sm font-medium mb-1.5">E-mail *</label>
              <input v-model="form.email" type="email" placeholder="usuario@empresa.com" class="input-dark" />
            </div>
            <div v-if="editingUser">
              <label class="block text-text-secondary text-sm font-medium mb-1.5">Nome completo</label>
              <input v-model="form.name" type="text" placeholder="Nome do usuário" class="input-dark" />
            </div>
            <div>
              <label class="block text-text-secondary text-sm font-medium mb-1.5">Cargo *</label>
              <select v-model="form.role" class="input-dark">
                <option value="admin">Admin — Acesso total exceto billing</option>
                <option value="agent">Agente — Atendimento e inbox</option>
                <option value="viewer">Viewer — Somente leitura</option>
              </select>
            </div>
            <div>
              <label class="block text-text-secondary text-sm font-medium mb-2">Canais permitidos</label>
              <div class="grid grid-cols-2 gap-2">
                <label v-for="ch in channelOptions" :key="ch.id" :class="['flex items-center gap-2.5 p-3 rounded-xl border cursor-pointer transition-all', form.channels.includes(ch.id) ? 'border-brand-dark-green bg-brand-neon bg-opacity-5' : 'border-border-subtle hover:border-brand-dark-green']">
                  <input type="checkbox" :value="ch.id" v-model="form.channels" class="hidden" />
                  <div :class="['w-6 h-6 rounded-lg flex items-center justify-center', ch.bg]">
                    <component :is="ch.icon" class="w-3.5 h-3.5 text-white" />
                  </div>
                  <span class="text-text-secondary text-sm">{{ ch.label }}</span>
                  <CheckIcon v-if="form.channels.includes(ch.id)" class="w-4 h-4 text-brand-neon ml-auto" />
                </label>
              </div>
            </div>
          </div>
          <div class="flex gap-3 mt-6">
            <button class="btn-ghost flex-1" @click="showModal = false">Cancelar</button>
            <button class="btn-neon flex-1" @click="saveUser">
              {{ editingUser ? 'Salvar Alterações' : 'Enviar Convite' }}
            </button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import {
  UserPlusIcon, SearchIcon, EditIcon, TrashIcon, PauseIcon, PlayIcon,
  UsersIcon, ShieldIcon, UserCheckIcon, UserXIcon, MailIcon, XIcon, CheckIcon,
  MessageCircleIcon, FacebookIcon, InstagramIcon, StarIcon,
} from 'lucide-vue-next'

definePageMeta({ layout: 'dashboard' })

const search = ref('')
const filterRole = ref('')
const filterStatus = ref('')
const showModal = ref(false)
const editingUser = ref<any>(null)

const form = reactive({ email: '', name: '', role: 'agent', channels: ['instagram', 'facebook', 'whatsapp', 'email', 'google'] })

const avatarColors = ['bg-brand-dark-green text-brand-neon', 'bg-status-info bg-opacity-30 text-status-info', 'bg-purple-900 text-purple-300', 'bg-status-warning bg-opacity-30 text-status-warning', 'bg-status-error bg-opacity-30 text-status-error']

const users = ref([
  { id: '1', name: 'Lucas Oliveira', email: 'lucas@acme.com', role: 'owner', status: 'active', lastSeen: 'Agora', channels: ['instagram', 'facebook', 'whatsapp', 'email', 'google'], avatarBg: avatarColors[0] },
  { id: '2', name: 'Ana Beatriz', email: 'ana@acme.com', role: 'admin', status: 'active', lastSeen: '5 min atrás', channels: ['instagram', 'facebook', 'whatsapp'], avatarBg: avatarColors[1] },
  { id: '3', name: 'Carlos Mendes', email: 'carlos@acme.com', role: 'agent', status: 'active', lastSeen: '1h atrás', channels: ['whatsapp', 'email'], avatarBg: avatarColors[2] },
  { id: '4', name: 'Fernanda Lima', email: 'fernanda@acme.com', role: 'agent', status: 'active', lastSeen: '3h atrás', channels: ['instagram', 'facebook'], avatarBg: avatarColors[3] },
  { id: '5', name: 'Roberto Silva', email: 'roberto@acme.com', role: 'viewer', status: 'inactive', lastSeen: '2 dias atrás', channels: ['email'], avatarBg: avatarColors[4] },
])

const pendingInvites = ref([
  { email: 'novo@empresa.com', role: 'agent', sentAt: 'há 2 dias' },
  { email: 'parceiro@cliente.com', role: 'viewer', sentAt: 'há 5 dias' },
])

const channelOptions = [
  { id: 'whatsapp', label: 'WhatsApp', bg: 'bg-channel-whatsapp', icon: MessageCircleIcon },
  { id: 'instagram', label: 'Instagram', bg: 'bg-channel-instagram', icon: InstagramIcon },
  { id: 'facebook', label: 'Facebook', bg: 'bg-channel-facebook', icon: FacebookIcon },
  { id: 'email', label: 'E-mail', bg: 'bg-channel-email', icon: MailIcon },
  { id: 'google', label: 'Google', bg: 'bg-channel-google', icon: StarIcon },
]

const stats = computed(() => [
  { label: 'Total de Usuários', value: users.value.length, icon: UsersIcon, bg: 'bg-brand-neon bg-opacity-10', color: 'text-brand-neon' },
  { label: 'Admins', value: users.value.filter(u => ['owner', 'admin'].includes(u.role)).length, icon: ShieldIcon, bg: 'bg-status-info bg-opacity-10', color: 'text-status-info' },
  { label: 'Ativos', value: users.value.filter(u => u.status === 'active').length, icon: UserCheckIcon, bg: 'bg-status-success bg-opacity-10', color: 'text-status-success' },
  { label: 'Inativos', value: users.value.filter(u => u.status !== 'active').length, icon: UserXIcon, bg: 'bg-status-error bg-opacity-10', color: 'text-status-error' },
])

const filteredUsers = computed(() => {
  let list = users.value
  if (search.value) list = list.filter(u => u.name.toLowerCase().includes(search.value.toLowerCase()) || u.email.toLowerCase().includes(search.value.toLowerCase()))
  if (filterRole.value) list = list.filter(u => u.role === filterRole.value)
  if (filterStatus.value) list = list.filter(u => u.status === filterStatus.value)
  return list
})

const initials = (name: string) => name.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2)
const roleLabel = (r: string) => ({ owner: 'Owner', admin: 'Admin', agent: 'Agente', viewer: 'Viewer' }[r] || r)
const roleBadge = (r: string) => ({ owner: 'bg-purple-900 text-purple-300 border border-purple-700', admin: 'bg-status-info bg-opacity-15 text-status-info border border-status-info border-opacity-30', agent: 'badge-neon', viewer: 'bg-bg-elevated text-text-muted border border-border-subtle' }[r] || '')
const statusLabel = (s: string) => ({ active: 'Ativo', inactive: 'Inativo', pending: 'Pendente' }[s] || s)
const statusBadge = (s: string) => ({ active: 'bg-status-success bg-opacity-15 text-status-success border border-status-success border-opacity-30', inactive: 'bg-bg-elevated text-text-muted border border-border-subtle', pending: 'bg-status-warning bg-opacity-15 text-status-warning border border-status-warning border-opacity-30' }[s] || '')
const statusDot = (s: string) => ({ active: 'bg-status-success', inactive: 'bg-text-muted', pending: 'bg-status-warning' }[s] || 'bg-text-muted')
const channelBg = (ch: string) => ({ whatsapp: 'bg-channel-whatsapp', instagram: 'bg-channel-instagram', facebook: 'bg-channel-facebook', email: 'bg-channel-email', google: 'bg-channel-google' }[ch] || 'bg-bg-elevated')

const openModal = (user?: any) => {
  editingUser.value = user || null
  if (user) { form.name = user.name; form.email = user.email; form.role = user.role; form.channels = [...user.channels] }
  else { form.email = ''; form.name = ''; form.role = 'agent'; form.channels = ['instagram', 'facebook', 'whatsapp', 'email', 'google'] }
  showModal.value = true
}

const saveUser = () => {
  if (editingUser.value) {
    const u = users.value.find(u => u.id === editingUser.value.id)
    if (u) { u.name = form.name; u.role = form.role; u.channels = [...form.channels] }
  } else {
    if (!form.email) return
    pendingInvites.value.unshift({ email: form.email, role: form.role, sentAt: 'agora' })
  }
  showModal.value = false
}

const toggleStatus = (user: any) => { user.status = user.status === 'active' ? 'inactive' : 'active' }
const removeUser = (id: string) => { users.value = users.value.filter(u => u.id !== id) }
const resendInvite = (inv: any) => { inv.sentAt = 'agora' }
const cancelInvite = (email: string) => { pendingInvites.value = pendingInvites.value.filter(i => i.email !== email) }
</script>
