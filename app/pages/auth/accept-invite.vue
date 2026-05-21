<template>
  <div class="min-h-screen bg-bg-main flex items-center justify-center p-4">
    <div class="absolute inset-0 overflow-hidden pointer-events-none">
      <div class="absolute top-1/3 left-1/3 w-96 h-96 bg-brand-neon opacity-5 rounded-full blur-3xl" />
    </div>

    <div class="relative w-full max-w-md">
      <div class="text-center mb-8">
        <div class="w-16 h-16 rounded-2xl bg-gradient-neon flex items-center justify-center mx-auto mb-4 shadow-neon-lg">
          <span class="text-bg-main font-black text-2xl">O</span>
        </div>
        <h1 class="text-text-primary font-bold text-2xl">OmniCRM</h1>
      </div>

      <div class="card p-8">
        <!-- Loading state -->
        <div v-if="loading" class="text-center py-8">
          <LoaderIcon class="w-8 h-8 text-brand-neon animate-spin mx-auto mb-3" />
          <p class="text-text-secondary text-sm">Verificando convite...</p>
        </div>

        <!-- Invalid token -->
        <div v-else-if="!invite" class="text-center py-8">
          <AlertCircleIcon class="w-12 h-12 text-status-error mx-auto mb-3" />
          <h2 class="text-text-primary font-semibold text-lg mb-2">Convite inválido</h2>
          <p class="text-text-muted text-sm mb-4">Este link de convite é inválido ou expirou.</p>
          <NuxtLink to="/auth/login" class="btn-neon text-sm">Ir para o login</NuxtLink>
        </div>

        <!-- Accept form -->
        <div v-else>
          <div class="flex items-center gap-3 p-3 bg-brand-neon bg-opacity-5 border border-brand-dark-green border-opacity-30 rounded-xl mb-6">
            <div class="w-10 h-10 rounded-xl bg-brand-dark-green flex items-center justify-center">
              <span class="text-brand-neon font-bold text-sm">{{ invite.company[0] }}</span>
            </div>
            <div>
              <p class="text-text-primary text-sm font-medium">{{ invite.company }}</p>
              <p class="text-text-muted text-xs">Você foi convidado como <span class="text-brand-neon">{{ roleLabel(invite.role) }}</span></p>
            </div>
          </div>

          <h2 class="text-text-primary font-semibold text-lg mb-5">Defina sua senha de acesso</h2>

          <div class="space-y-4">
            <div>
              <label class="block text-text-secondary text-sm font-medium mb-1.5">Nome completo</label>
              <input v-model="form.name" type="text" :placeholder="invite.name || 'Seu nome'" class="input-dark" />
            </div>
            <div>
              <label class="block text-text-secondary text-sm font-medium mb-1.5">E-mail</label>
              <input :value="invite.email" type="email" class="input-dark opacity-60 cursor-not-allowed" disabled />
            </div>
            <div>
              <label class="block text-text-secondary text-sm font-medium mb-1.5">Senha *</label>
              <input v-model="form.password" type="password" placeholder="Mínimo 8 caracteres" class="input-dark" minlength="8" />
            </div>
            <div>
              <label class="block text-text-secondary text-sm font-medium mb-1.5">Confirmar senha *</label>
              <input v-model="form.confirmPassword" type="password" placeholder="Repita a senha" class="input-dark" />
            </div>
          </div>

          <div v-if="error" class="mt-4 flex items-center gap-2 p-3 bg-status-error bg-opacity-10 border border-status-error border-opacity-30 rounded-xl">
            <AlertCircleIcon class="w-4 h-4 text-status-error flex-shrink-0" />
            <p class="text-status-error text-sm">{{ error }}</p>
          </div>

          <button class="btn-neon w-full mt-6 py-3" :disabled="submitting || !form.password || form.password !== form.confirmPassword" @click="acceptInvite">
            <LoaderIcon v-if="submitting" class="w-4 h-4 animate-spin mr-2" />
            {{ submitting ? 'Ativando conta...' : 'Ativar minha conta 🚀' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { LoaderIcon, AlertCircleIcon } from 'lucide-vue-next'

definePageMeta({ layout: 'default' })

const route = useRoute()
const token = route.query.token as string

const loading = ref(true)
const submitting = ref(false)
const error = ref('')

// Simula verificação do token
const invite = ref<any>(null)
const form = reactive({ name: '', password: '', confirmPassword: '' })

onMounted(async () => {
  await new Promise(r => setTimeout(r, 800))
  // Demo: qualquer token é válido
  if (token) {
    invite.value = {
      email: 'novo@empresa.com',
      name: 'Novo Funcionário',
      role: 'agent',
      company: 'Acme Corp Demo',
    }
  }
  loading.value = false
})

const roleLabel = (r: string) => ({ owner: 'Owner', admin: 'Admin', agent: 'Agente', viewer: 'Viewer', financial: 'Financeiro' }[r] || r)

const acceptInvite = async () => {
  if (form.password !== form.confirmPassword) { error.value = 'As senhas não coincidem.'; return }
  submitting.value = true
  error.value = ''
  await new Promise(r => setTimeout(r, 1000))
  navigateTo('/dashboard')
}
</script>
