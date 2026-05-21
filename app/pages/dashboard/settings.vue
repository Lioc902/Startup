<template>
  <div class="p-6 space-y-6 animate-fade-in max-w-3xl">
    <div>
      <h1 class="text-text-primary font-bold text-2xl">Configurações</h1>
      <p class="text-text-secondary text-sm mt-1">Gerencie sua conta e preferências</p>
    </div>

    <!-- Tabs -->
    <div class="flex gap-1 bg-bg-card p-1 rounded-xl w-fit border border-border-subtle">
      <button
        v-for="tab in tabs"
        :key="tab.id"
        :class="['px-4 py-2 rounded-lg text-sm font-medium transition-all', activeTab === tab.id ? 'bg-brand-neon text-bg-main' : 'text-text-secondary hover:text-text-primary']"
        @click="activeTab = tab.id"
      >
        {{ tab.label }}
      </button>
    </div>

    <!-- Profile Tab -->
    <div v-if="activeTab === 'profile'" class="card p-6 space-y-5">
      <h2 class="text-text-primary font-semibold">Perfil</h2>
      <div class="flex items-center gap-4">
        <div class="w-16 h-16 rounded-2xl bg-brand-dark-green flex items-center justify-center">
          <span class="text-brand-neon font-black text-xl">{{ userInitials }}</span>
        </div>
        <div>
          <button class="btn-neon-outline text-sm py-1.5 px-3">Alterar foto</button>
          <p class="text-text-muted text-xs mt-1">JPG, PNG ou GIF. Máx 2MB.</p>
        </div>
      </div>
      <div class="grid grid-cols-2 gap-4">
        <div>
          <label class="block text-text-secondary text-sm font-medium mb-1.5">Nome completo</label>
          <input v-model="profile.fullName" type="text" class="input-dark" />
        </div>
        <div>
          <label class="block text-text-secondary text-sm font-medium mb-1.5">E-mail</label>
          <input v-model="profile.email" type="email" class="input-dark" disabled />
        </div>
      </div>
      <button class="btn-neon text-sm" @click="saveProfile">Salvar alterações</button>
    </div>

    <!-- Company Tab -->
    <div v-if="activeTab === 'company'" class="card p-6 space-y-5">
      <h2 class="text-text-primary font-semibold">Empresa</h2>
      <div class="grid grid-cols-2 gap-4">
        <div>
          <label class="block text-text-secondary text-sm font-medium mb-1.5">Nome da empresa</label>
          <input v-model="company.name" type="text" class="input-dark" />
        </div>
        <div>
          <label class="block text-text-secondary text-sm font-medium mb-1.5">Slug</label>
          <input v-model="company.slug" type="text" class="input-dark" />
        </div>
        <div>
          <label class="block text-text-secondary text-sm font-medium mb-1.5">Plano</label>
          <div class="input-dark flex items-center justify-between cursor-not-allowed opacity-60">
            <span>{{ company.plan }}</span>
            <span class="badge-neon text-xs">Ativo</span>
          </div>
        </div>
        <div>
          <label class="block text-text-secondary text-sm font-medium mb-1.5">Domínio</label>
          <input v-model="company.domain" type="text" placeholder="empresa.com" class="input-dark" />
        </div>
      </div>
      <button class="btn-neon text-sm">Salvar empresa</button>
    </div>

    <!-- Security Tab -->
    <div v-if="activeTab === 'security'" class="card p-6 space-y-5">
      <h2 class="text-text-primary font-semibold">Segurança</h2>
      <div class="space-y-4">
        <div>
          <label class="block text-text-secondary text-sm font-medium mb-1.5">Senha atual</label>
          <input type="password" placeholder="••••••••" class="input-dark" />
        </div>
        <div>
          <label class="block text-text-secondary text-sm font-medium mb-1.5">Nova senha</label>
          <input type="password" placeholder="••••••••" class="input-dark" />
        </div>
        <div>
          <label class="block text-text-secondary text-sm font-medium mb-1.5">Confirmar nova senha</label>
          <input type="password" placeholder="••••••••" class="input-dark" />
        </div>
      </div>
      <button class="btn-neon text-sm">Alterar senha</button>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'dashboard' })

const { currentUser, tenant } = useTenant()

const activeTab = ref('profile')
const tabs = [
  { id: 'profile', label: 'Perfil' },
  { id: 'company', label: 'Empresa' },
  { id: 'security', label: 'Segurança' },
]

const profile = reactive({
  fullName: currentUser.value?.full_name || '',
  email: currentUser.value?.email || '',
})

const company = reactive({
  name: tenant.value?.name || '',
  slug: tenant.value?.slug || '',
  plan: tenant.value?.plan || 'starter',
  domain: tenant.value?.domain || '',
})

const userInitials = computed(() =>
  (profile.fullName || 'U').split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
)

const saveProfile = async () => {
  // Update profile via Supabase
}
</script>
