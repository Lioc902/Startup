<template>
  <div class="min-h-screen bg-bg-main flex items-center justify-center p-4">
    <div class="absolute inset-0 overflow-hidden pointer-events-none">
      <div class="absolute top-1/3 right-1/4 w-96 h-96 bg-brand-neon opacity-5 rounded-full blur-3xl" />
    </div>

    <div class="relative w-full max-w-md">
      <div class="text-center mb-8">
        <div class="w-16 h-16 rounded-2xl bg-gradient-neon flex items-center justify-center mx-auto mb-4 shadow-neon-lg">
          <span class="text-bg-main font-black text-2xl">O</span>
        </div>
        <h1 class="text-text-primary font-bold text-2xl">OmniCRM</h1>
        <p class="text-text-secondary text-sm mt-1">Crie sua conta gratuita</p>
      </div>

      <div class="card p-8">
        <h2 class="text-text-primary font-semibold text-xl mb-6">Criar conta</h2>

        <form @submit.prevent="handleRegister" class="space-y-4">
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-text-secondary text-sm font-medium mb-1.5">Nome</label>
              <input v-model="form.firstName" type="text" placeholder="João" class="input-dark" required />
            </div>
            <div>
              <label class="block text-text-secondary text-sm font-medium mb-1.5">Sobrenome</label>
              <input v-model="form.lastName" type="text" placeholder="Silva" class="input-dark" required />
            </div>
          </div>

          <div>
            <label class="block text-text-secondary text-sm font-medium mb-1.5">Nome da Empresa</label>
            <input v-model="form.company" type="text" placeholder="Minha Empresa Ltda" class="input-dark" required />
          </div>

          <div>
            <label class="block text-text-secondary text-sm font-medium mb-1.5">E-mail</label>
            <input v-model="form.email" type="email" placeholder="seu@email.com" class="input-dark" required />
          </div>

          <div>
            <label class="block text-text-secondary text-sm font-medium mb-1.5">Senha</label>
            <input v-model="form.password" type="password" placeholder="Mínimo 8 caracteres" class="input-dark" required minlength="8" />
          </div>

          <div v-if="error" class="flex items-center gap-2 p-3 bg-status-error bg-opacity-10 border border-status-error border-opacity-30 rounded-xl">
            <AlertCircleIcon class="w-4 h-4 text-status-error flex-shrink-0" />
            <p class="text-status-error text-sm">{{ error }}</p>
          </div>

          <div v-if="success" class="flex items-center gap-2 p-3 bg-status-success bg-opacity-10 border border-status-success border-opacity-30 rounded-xl">
            <CheckCircleIcon class="w-4 h-4 text-status-success flex-shrink-0" />
            <p class="text-status-success text-sm">Conta criada! Verifique seu e-mail.</p>
          </div>

          <button type="submit" class="btn-neon w-full py-3 text-base" :disabled="loading">
            <span v-if="loading" class="flex items-center justify-center gap-2">
              <LoaderIcon class="w-4 h-4 animate-spin" />
              Criando conta...
            </span>
            <span v-else>Criar conta grátis</span>
          </button>
        </form>

        <div class="mt-6 pt-6 border-t border-border-subtle">
          <p class="text-text-muted text-sm text-center">
            Já tem conta?
            <NuxtLink to="/auth/login" class="text-brand-neon hover:underline font-medium">Entrar</NuxtLink>
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { AlertCircleIcon, CheckCircleIcon, LoaderIcon } from 'lucide-vue-next'

definePageMeta({ layout: 'default' })

const supabase = useSupabaseClient()
const form = reactive({ firstName: '', lastName: '', company: '', email: '', password: '' })
const loading = ref(false)
const error = ref('')
const success = ref(false)

const handleRegister = async () => {
  loading.value = true
  error.value = ''
  try {
    const { data, error: authError } = await supabase.auth.signUp({
      email: form.email,
      password: form.password,
      options: {
        data: {
          full_name: `${form.firstName} ${form.lastName}`,
          company: form.company,
        },
      },
    })
    if (authError) throw authError
    success.value = true
  } catch (err: any) {
    error.value = err.message || 'Erro ao criar conta.'
  } finally {
    loading.value = false
  }
}
</script>
