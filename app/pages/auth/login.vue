<template>
  <div class="min-h-screen bg-bg-main flex items-center justify-center p-4">
    <!-- Background decoration -->
    <div class="absolute inset-0 overflow-hidden pointer-events-none">
      <div class="absolute top-1/4 left-1/4 w-96 h-96 bg-brand-neon opacity-5 rounded-full blur-3xl" />
      <div class="absolute bottom-1/4 right-1/4 w-64 h-64 bg-brand-dark-green opacity-10 rounded-full blur-2xl" />
    </div>

    <div class="relative w-full max-w-md">
      <!-- Logo -->
      <div class="text-center mb-8">
        <div class="w-16 h-16 rounded-2xl bg-gradient-neon flex items-center justify-center mx-auto mb-4 shadow-neon-lg">
          <span class="text-bg-main font-black text-2xl">O</span>
        </div>
        <h1 class="text-text-primary font-bold text-2xl">OmniCRM</h1>
        <p class="text-text-secondary text-sm mt-1">Plataforma Omnichannel Premium</p>
      </div>

      <!-- Card -->
      <div class="card p-8">
        <h2 class="text-text-primary font-semibold text-xl mb-6">Entrar na plataforma</h2>

        <form @submit.prevent="handleLogin" class="space-y-4">
          <div>
            <label class="block text-text-secondary text-sm font-medium mb-1.5">E-mail</label>
            <input
              v-model="form.email"
              type="email"
              placeholder="seu@email.com"
              class="input-dark"
              required
              autocomplete="email"
            />
          </div>

          <div>
            <label class="block text-text-secondary text-sm font-medium mb-1.5">Senha</label>
            <div class="relative">
              <input
                v-model="form.password"
                :type="showPassword ? 'text' : 'password'"
                placeholder="••••••••"
                class="input-dark pr-10"
                required
                autocomplete="current-password"
              />
              <button
                type="button"
                class="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-secondary transition-colors"
                @click="showPassword = !showPassword"
              >
                <EyeIcon v-if="!showPassword" class="w-4 h-4" />
                <EyeOffIcon v-else class="w-4 h-4" />
              </button>
            </div>
          </div>

          <!-- Error -->
          <div v-if="error" class="flex items-center gap-2 p-3 bg-status-error bg-opacity-10 border border-status-error border-opacity-30 rounded-xl">
            <AlertCircleIcon class="w-4 h-4 text-status-error flex-shrink-0" />
            <p class="text-status-error text-sm">{{ error }}</p>
          </div>

          <button
            type="submit"
            class="btn-neon w-full py-3 text-base"
            :disabled="loading"
          >
            <span v-if="loading" class="flex items-center justify-center gap-2">
              <LoaderIcon class="w-4 h-4 animate-spin" />
              Entrando...
            </span>
            <span v-else>Entrar</span>
          </button>
        </form>

        <div class="mt-6 pt-6 border-t border-border-subtle">
          <p class="text-text-muted text-sm text-center">
            Não tem conta?
            <NuxtLink to="/auth/register" class="text-brand-neon hover:underline font-medium">
              Criar conta grátis
            </NuxtLink>
          </p>
        </div>
      </div>

      <!-- Demo hint -->
      <div class="mt-4 p-3 bg-brand-neon bg-opacity-5 border border-brand-dark-green border-opacity-30 rounded-xl">
        <p class="text-text-muted text-xs text-center">
          <span class="text-brand-neon font-medium">Demo:</span>
          Use qualquer e-mail e senha para explorar a plataforma
        </p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { EyeIcon, EyeOffIcon, AlertCircleIcon, LoaderIcon } from 'lucide-vue-next'

definePageMeta({ layout: 'default' })

const supabase = useSupabaseClient()
const user = useSupabaseUser()

const form = reactive({ email: '', password: '' })
const loading = ref(false)
const error = ref('')
const showPassword = ref(false)

// Redirect if already logged in
watchEffect(() => {
  if (user.value) navigateTo('/dashboard')
})

const handleLogin = async () => {
  loading.value = true
  error.value = ''
  try {
    const { error: authError } = await supabase.auth.signInWithPassword({
      email: form.email,
      password: form.password,
    })
    if (authError) throw authError
    navigateTo('/dashboard')
  } catch (err: any) {
    error.value = err.message || 'Erro ao fazer login. Verifique suas credenciais.'
  } finally {
    loading.value = false
  }
}
</script>
