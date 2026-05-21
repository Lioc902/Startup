<template>
  <div class="min-h-screen bg-bg-main flex items-center justify-center p-4">
    <div class="absolute inset-0 overflow-hidden pointer-events-none">
      <div class="absolute top-1/3 right-1/4 w-96 h-96 bg-brand-neon opacity-5 rounded-full blur-3xl" />
      <div class="absolute bottom-1/4 left-1/4 w-64 h-64 bg-brand-dark-green opacity-10 rounded-full blur-2xl" />
    </div>

    <div class="relative w-full max-w-2xl">
      <!-- Logo -->
      <div class="text-center mb-8">
        <div class="w-16 h-16 rounded-2xl bg-gradient-neon flex items-center justify-center mx-auto mb-4 shadow-neon-lg">
          <span class="text-bg-main font-black text-2xl">O</span>
        </div>
        <h1 class="text-text-primary font-bold text-2xl">OmniCRM</h1>
        <p class="text-text-secondary text-sm mt-1">Crie a conta da sua empresa — é grátis</p>
      </div>

      <!-- Step indicator -->
      <div class="flex items-center justify-center gap-2 mb-8">
        <div v-for="(s, i) in steps" :key="i" class="flex items-center gap-2">
          <div :class="['w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all', step > i ? 'bg-brand-neon text-bg-main' : step === i ? 'bg-brand-dark-green text-brand-neon border border-brand-neon' : 'bg-bg-card text-text-muted border border-border-subtle']">
            <CheckIcon v-if="step > i" class="w-4 h-4" />
            <span v-else>{{ i + 1 }}</span>
          </div>
          <span :class="['text-xs font-medium hidden sm:block', step === i ? 'text-brand-neon' : 'text-text-muted']">{{ s }}</span>
          <div v-if="i < steps.length - 1" class="w-8 h-px bg-border-subtle" />
        </div>
      </div>

      <div class="card p-8">
        <!-- Step 1: Dados pessoais -->
        <div v-if="step === 0" class="space-y-4 animate-fade-in">
          <h2 class="text-text-primary font-semibold text-lg mb-5">Seus dados de acesso</h2>
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-text-secondary text-sm font-medium mb-1.5">Nome *</label>
              <input v-model="form.firstName" type="text" placeholder="João" class="input-dark" />
            </div>
            <div>
              <label class="block text-text-secondary text-sm font-medium mb-1.5">Sobrenome *</label>
              <input v-model="form.lastName" type="text" placeholder="Silva" class="input-dark" />
            </div>
          </div>
          <div>
            <label class="block text-text-secondary text-sm font-medium mb-1.5">E-mail corporativo *</label>
            <input v-model="form.email" type="email" placeholder="joao@empresa.com" class="input-dark" />
          </div>
          <div>
            <label class="block text-text-secondary text-sm font-medium mb-1.5">Senha *</label>
            <input v-model="form.password" type="password" placeholder="Mínimo 8 caracteres" class="input-dark" minlength="8" />
          </div>
          <div>
            <label class="block text-text-secondary text-sm font-medium mb-1.5">Telefone</label>
            <input v-model="form.phone" type="tel" placeholder="+55 11 99999-9999" class="input-dark" />
          </div>
        </div>

        <!-- Step 2: Dados da empresa -->
        <div v-if="step === 1" class="space-y-4 animate-fade-in">
          <h2 class="text-text-primary font-semibold text-lg mb-5">Dados da empresa</h2>
          <div>
            <label class="block text-text-secondary text-sm font-medium mb-1.5">Nome da Empresa *</label>
            <input v-model="form.companyName" type="text" placeholder="Acme Tecnologia Ltda" class="input-dark" @input="generateSlug" />
          </div>
          <div>
            <label class="block text-text-secondary text-sm font-medium mb-1.5">CNPJ</label>
            <input v-model="form.cnpj" type="text" placeholder="00.000.000/0001-00" class="input-dark" />
          </div>
          <div>
            <label class="block text-text-secondary text-sm font-medium mb-1.5">Subdomínio *</label>
            <div class="flex items-center gap-0">
              <input v-model="form.slug" type="text" placeholder="minha-empresa" class="input-dark rounded-r-none flex-1" />
              <span class="bg-bg-elevated border border-border-subtle border-l-0 text-text-muted text-sm px-3 py-2.5 rounded-r-xl">.omnicrm.app</span>
            </div>
            <p class="text-text-muted text-xs mt-1">Apenas letras minúsculas, números e hífens</p>
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-text-secondary text-sm font-medium mb-1.5">Telefone da empresa</label>
              <input v-model="form.companyPhone" type="tel" placeholder="+55 11 3000-0000" class="input-dark" />
            </div>
            <div>
              <label class="block text-text-secondary text-sm font-medium mb-1.5">Website</label>
              <input v-model="form.website" type="url" placeholder="https://empresa.com" class="input-dark" />
            </div>
          </div>
          <div>
            <label class="block text-text-secondary text-sm font-medium mb-1.5">Segmento</label>
            <select v-model="form.segment" class="input-dark">
              <option value="">Selecione...</option>
              <option value="ecommerce">E-commerce / Varejo</option>
              <option value="saas">SaaS / Tecnologia</option>
              <option value="services">Serviços</option>
              <option value="health">Saúde</option>
              <option value="education">Educação</option>
              <option value="finance">Financeiro</option>
              <option value="other">Outro</option>
            </select>
          </div>
        </div>

        <!-- Step 3: Identidade visual -->
        <div v-if="step === 2" class="space-y-5 animate-fade-in">
          <h2 class="text-text-primary font-semibold text-lg mb-5">Identidade visual</h2>
          <div>
            <label class="block text-text-secondary text-sm font-medium mb-2">Logo da empresa</label>
            <div class="border-2 border-dashed border-border-subtle rounded-2xl p-8 text-center hover:border-brand-dark-green transition-colors cursor-pointer" @click="triggerUpload">
              <div v-if="!form.logoPreview">
                <UploadIcon class="w-8 h-8 text-text-muted mx-auto mb-2" />
                <p class="text-text-secondary text-sm">Clique para fazer upload</p>
                <p class="text-text-muted text-xs mt-1">PNG, JPG ou SVG. Máx 2MB.</p>
              </div>
              <div v-else class="flex items-center justify-center gap-3">
                <img :src="form.logoPreview" class="w-16 h-16 object-contain rounded-xl" />
                <div class="text-left">
                  <p class="text-text-primary text-sm font-medium">Logo carregada</p>
                  <button class="text-status-error text-xs hover:underline" @click.stop="form.logoPreview = ''">Remover</button>
                </div>
              </div>
            </div>
            <input ref="fileInput" type="file" accept="image/*" class="hidden" @change="handleLogoUpload" />
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-text-secondary text-sm font-medium mb-2">Cor principal</label>
              <div class="flex items-center gap-3">
                <input v-model="form.primaryColor" type="color" class="w-10 h-10 rounded-xl border border-border-subtle cursor-pointer bg-transparent" />
                <input v-model="form.primaryColor" type="text" class="input-dark flex-1 font-mono text-sm" placeholder="#5DD62C" />
              </div>
            </div>
            <div>
              <label class="block text-text-secondary text-sm font-medium mb-2">Cor secundária</label>
              <div class="flex items-center gap-3">
                <input v-model="form.secondaryColor" type="color" class="w-10 h-10 rounded-xl border border-border-subtle cursor-pointer bg-transparent" />
                <input v-model="form.secondaryColor" type="text" class="input-dark flex-1 font-mono text-sm" placeholder="#337418" />
              </div>
            </div>
          </div>
          <!-- Preview -->
          <div class="p-4 rounded-2xl border border-border-subtle" :style="{ borderColor: form.primaryColor + '40' }">
            <p class="text-text-muted text-xs mb-3">Preview do tema</p>
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm" :style="{ background: `linear-gradient(135deg, ${form.primaryColor}, ${form.secondaryColor})` }">
                {{ form.companyName?.[0] || 'A' }}
              </div>
              <div>
                <p class="text-text-primary font-semibold text-sm">{{ form.companyName || 'Sua Empresa' }}</p>
                <p class="text-text-muted text-xs">{{ form.slug || 'seu-slug' }}.omnicrm.app</p>
              </div>
              <button class="ml-auto px-3 py-1.5 rounded-lg text-xs font-semibold text-bg-main" :style="{ background: form.primaryColor }">Botão</button>
            </div>
          </div>
        </div>

        <!-- Step 4: Plano -->
        <div v-if="step === 3" class="space-y-4 animate-fade-in">
          <h2 class="text-text-primary font-semibold text-lg mb-5">Escolha seu plano</h2>
          <div class="grid grid-cols-1 gap-3">
            <div
              v-for="plan in plans" :key="plan.id"
              :class="['p-4 rounded-2xl border-2 cursor-pointer transition-all', form.plan === plan.id ? 'border-brand-neon bg-brand-neon bg-opacity-5' : 'border-border-subtle hover:border-brand-dark-green']"
              @click="form.plan = plan.id"
            >
              <div class="flex items-start justify-between">
                <div class="flex items-center gap-3">
                  <div :class="['w-10 h-10 rounded-xl flex items-center justify-center', plan.bg]">
                    <component :is="plan.icon" :class="['w-5 h-5', plan.color]" />
                  </div>
                  <div>
                    <div class="flex items-center gap-2">
                      <p class="text-text-primary font-semibold">{{ plan.name }}</p>
                      <span v-if="plan.badge" class="badge-neon text-xs">{{ plan.badge }}</span>
                    </div>
                    <p class="text-text-muted text-xs">{{ plan.description }}</p>
                  </div>
                </div>
                <div class="text-right">
                  <p class="text-text-primary font-bold">{{ plan.price }}</p>
                  <p class="text-text-muted text-xs">{{ plan.period }}</p>
                </div>
              </div>
              <div class="mt-3 flex flex-wrap gap-1.5">
                <span v-for="f in plan.features" :key="f" class="text-xs px-2 py-0.5 bg-bg-elevated rounded-full text-text-muted">{{ f }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Error -->
        <div v-if="error" class="mt-4 flex items-center gap-2 p-3 bg-status-error bg-opacity-10 border border-status-error border-opacity-30 rounded-xl">
          <AlertCircleIcon class="w-4 h-4 text-status-error flex-shrink-0" />
          <p class="text-status-error text-sm">{{ error }}</p>
        </div>

        <!-- Success -->
        <div v-if="success" class="mt-4 flex items-center gap-2 p-3 bg-status-success bg-opacity-10 border border-status-success border-opacity-30 rounded-xl">
          <CheckCircleIcon class="w-4 h-4 text-status-success flex-shrink-0" />
          <p class="text-status-success text-sm">Conta criada! Redirecionando...</p>
        </div>

        <!-- Navigation -->
        <div class="flex gap-3 mt-6">
          <button v-if="step > 0" class="btn-ghost flex-1" @click="step--">← Voltar</button>
          <button v-if="step < steps.length - 1" class="btn-neon flex-1" :disabled="!canNext" @click="nextStep">
            Continuar →
          </button>
          <button v-else class="btn-neon flex-1" :disabled="loading" @click="submit">
            <LoaderIcon v-if="loading" class="w-4 h-4 animate-spin mr-2" />
            {{ loading ? 'Criando conta...' : 'Criar conta grátis 🚀' }}
          </button>
        </div>
      </div>

      <p class="text-text-muted text-sm text-center mt-4">
        Já tem conta?
        <NuxtLink to="/auth/login" class="text-brand-neon hover:underline font-medium">Entrar</NuxtLink>
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { CheckIcon, UploadIcon, AlertCircleIcon, CheckCircleIcon, LoaderIcon, ZapIcon, RocketIcon, BuildingIcon } from 'lucide-vue-next'

definePageMeta({ layout: 'default' })

const step = ref(0)
const loading = ref(false)
const error = ref('')
const success = ref(false)
const fileInput = ref<HTMLInputElement>()

const steps = ['Seus dados', 'Empresa', 'Visual', 'Plano']

const form = reactive({
  firstName: '', lastName: '', email: '', password: '', phone: '',
  companyName: '', cnpj: '', slug: '', companyPhone: '', website: '', segment: '',
  logoPreview: '', primaryColor: '#5DD62C', secondaryColor: '#337418',
  plan: 'starter',
})

const plans = [
  { id: 'starter', name: 'Starter', price: 'Grátis', period: 'para sempre', badge: '', description: 'Ideal para começar', bg: 'bg-bg-elevated', color: 'text-text-secondary', icon: ZapIcon, features: ['2 usuários', '3 canais', '1.000 msgs/mês'] },
  { id: 'growth', name: 'Growth', price: 'R$ 297/mês', period: 'por empresa', badge: 'Popular', description: 'Para times em crescimento', bg: 'bg-brand-neon bg-opacity-10', color: 'text-brand-neon', icon: RocketIcon, features: ['10 usuários', 'Todos os canais', 'Financeiro', 'E-mail Marketing'] },
  { id: 'enterprise', name: 'Enterprise', price: 'Sob consulta', period: 'personalizado', badge: '', description: 'Para grandes operações', bg: 'bg-status-info bg-opacity-10', color: 'text-status-info', icon: BuildingIcon, features: ['Usuários ilimitados', 'SLA dedicado', 'Onboarding guiado', 'API completa'] },
]

const canNext = computed(() => {
  if (step.value === 0) return form.firstName && form.email && form.password.length >= 8
  if (step.value === 1) return form.companyName && form.slug
  return true
})

const generateSlug = () => {
  form.slug = form.companyName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

const nextStep = () => { if (canNext.value) step.value++ }

const triggerUpload = () => fileInput.value?.click()

const handleLogoUpload = (e: Event) => {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return
  const reader = new FileReader()
  reader.onload = (ev) => { form.logoPreview = ev.target?.result as string }
  reader.readAsDataURL(file)
}

const submit = async () => {
  loading.value = true
  error.value = ''
  // Demo mode: simula criação
  await new Promise(r => setTimeout(r, 1200))
  success.value = true
  setTimeout(() => navigateTo('/dashboard'), 1500)
  loading.value = false
}
</script>
