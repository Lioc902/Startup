<template>
  <div class="p-6 space-y-6 animate-fade-in">
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-text-primary font-bold text-2xl">Central de Feedbacks</h1>
        <p class="text-text-secondary text-sm mt-1">Gerencie e priorize os feedbacks dos seus clientes</p>
      </div>
      <button class="btn-neon text-sm" @click="showModal = true">
        <PlusIcon class="w-4 h-4 mr-1.5" />
        Novo Feedback
      </button>
    </div>

    <!-- Stats -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <div v-for="stat in stats" :key="stat.label" class="card p-4">
        <p class="text-text-muted text-xs mb-1">{{ stat.label }}</p>
        <p class="text-text-primary font-bold text-2xl">{{ stat.value }}</p>
      </div>
    </div>

    <!-- Filters -->
    <div class="flex items-center gap-3 flex-wrap">
      <button
        v-for="f in categoryFilters"
        :key="f.id"
        :class="['px-3 py-1.5 rounded-xl text-sm font-medium transition-all', activeCategory === f.id ? 'bg-brand-neon text-bg-main' : 'bg-bg-card text-text-secondary hover:bg-bg-elevated border border-border-subtle']"
        @click="activeCategory = f.id"
      >
        {{ f.label }}
      </button>
    </div>

    <!-- Feedback Grid -->
    <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
      <div
        v-for="fb in filteredFeedbacks"
        :key="fb.id"
        class="card p-4 hover:border-brand-dark-green transition-all duration-200"
      >
        <div class="flex items-start justify-between gap-3 mb-3">
          <div class="flex-1">
            <div class="flex items-center gap-2 mb-1">
              <span :class="['badge text-xs', categoryBadge(fb.category)]">{{ fb.category }}</span>
              <span :class="['badge text-xs', priorityBadge(fb.priority)]">{{ priorityLabel(fb.priority) }}</span>
            </div>
            <h3 class="text-text-primary font-semibold text-sm leading-snug">{{ fb.title }}</h3>
          </div>
          <button
            class="flex flex-col items-center gap-0.5 p-2 rounded-xl hover:bg-bg-elevated transition-all group"
            @click="voteFeedback(fb.id)"
          >
            <ThumbsUpIcon class="w-4 h-4 text-text-muted group-hover:text-brand-neon transition-colors" />
            <span class="text-xs font-bold text-text-muted group-hover:text-brand-neon transition-colors">{{ fb.votes || 0 }}</span>
          </button>
        </div>

        <p v-if="fb.description" class="text-text-muted text-xs leading-relaxed mb-3 line-clamp-3">{{ fb.description }}</p>

        <div class="flex items-center justify-between pt-3 border-t border-border-subtle">
          <div class="flex items-center gap-2">
            <div class="w-6 h-6 rounded-full bg-bg-elevated border border-border-subtle flex items-center justify-center">
              <span class="text-text-muted text-xs">{{ getInitials(fb.contacts?.name || 'A') }}</span>
            </div>
            <span class="text-text-muted text-xs">{{ fb.contacts?.name || 'Anônimo' }}</span>
          </div>
          <span :class="['badge text-xs', statusBadge(fb.status)]">{{ statusLabel(fb.status) }}</span>
        </div>
      </div>
    </div>

    <!-- Modal -->
    <Teleport to="body">
      <div v-if="showModal" class="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4" @click.self="showModal = false">
        <div class="card w-full max-w-md p-6 animate-fade-in">
          <div class="flex items-center justify-between mb-5">
            <h3 class="text-text-primary font-semibold">Novo Feedback</h3>
            <button class="text-text-muted hover:text-text-primary" @click="showModal = false">
              <XIcon class="w-5 h-5" />
            </button>
          </div>
          <div class="space-y-4">
            <div>
              <label class="block text-text-secondary text-sm font-medium mb-1.5">Título *</label>
              <input v-model="form.title" type="text" placeholder="Descreva o feedback" class="input-dark" />
            </div>
            <div>
              <label class="block text-text-secondary text-sm font-medium mb-1.5">Descrição</label>
              <textarea v-model="form.description" rows="3" placeholder="Mais detalhes..." class="input-dark resize-none" />
            </div>
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block text-text-secondary text-sm font-medium mb-1.5">Categoria</label>
                <select v-model="form.category" class="input-dark">
                  <option value="feature">Feature</option>
                  <option value="bug">Bug</option>
                  <option value="improvement">Melhoria</option>
                  <option value="question">Dúvida</option>
                </select>
              </div>
              <div>
                <label class="block text-text-secondary text-sm font-medium mb-1.5">Prioridade</label>
                <select v-model="form.priority" class="input-dark">
                  <option value="low">Baixa</option>
                  <option value="medium">Média</option>
                  <option value="high">Alta</option>
                  <option value="critical">Crítica</option>
                </select>
              </div>
            </div>
          </div>
          <div class="flex gap-3 mt-6">
            <button class="btn-ghost flex-1" @click="showModal = false">Cancelar</button>
            <button class="btn-neon flex-1" :disabled="!form.title" @click="submit">Salvar</button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { PlusIcon, ThumbsUpIcon, XIcon } from 'lucide-vue-next'

definePageMeta({ layout: 'dashboard' })

const { feedbacks, fetchFeedbacks, createFeedback, voteFeedback } = useRoadmap()

const showModal = ref(false)
const activeCategory = ref('all')
const form = reactive({ title: '', description: '', category: 'feature', priority: 'medium' })

const categoryFilters = [
  { id: 'all', label: 'Todos' },
  { id: 'feature', label: 'Features' },
  { id: 'bug', label: 'Bugs' },
  { id: 'improvement', label: 'Melhorias' },
  { id: 'question', label: 'Dúvidas' },
]

const filteredFeedbacks = computed(() =>
  activeCategory.value === 'all' ? feedbacks.value : feedbacks.value.filter(f => f.category === activeCategory.value)
)

const stats = computed(() => [
  { label: 'Total', value: feedbacks.value.length },
  { label: 'Features', value: feedbacks.value.filter(f => f.category === 'feature').length },
  { label: 'Bugs', value: feedbacks.value.filter(f => f.category === 'bug').length },
  { label: 'Votos Totais', value: feedbacks.value.reduce((acc, f) => acc + (f.votes || 0), 0) },
])

const submit = async () => {
  if (!form.title) return
  await createFeedback({ ...form })
  Object.assign(form, { title: '', description: '', category: 'feature', priority: 'medium' })
  showModal.value = false
}

const getInitials = (name: string) => name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)

const categoryBadge = (c: string) => ({
  feature: 'badge-neon',
  bug: 'badge-error',
  improvement: 'badge-info',
  question: 'badge-warning',
  other: 'bg-bg-elevated text-text-muted border border-border-subtle',
}[c] || 'bg-bg-elevated text-text-muted')

const priorityLabel = (p: string) => ({ low: 'Baixa', medium: 'Média', high: 'Alta', critical: 'Crítica' }[p] || p)
const priorityBadge = (p: string) => ({
  low: 'bg-bg-elevated text-text-muted border border-border-subtle',
  medium: 'bg-status-info bg-opacity-15 text-status-info border border-status-info border-opacity-30',
  high: 'bg-status-warning bg-opacity-15 text-status-warning border border-status-warning border-opacity-30',
  critical: 'bg-status-error bg-opacity-15 text-status-error border border-status-error border-opacity-30',
}[p] || '')

const statusLabel = (s: string) => ({
  new: 'Novo', under_review: 'Em Análise', planned: 'Planejado',
  in_progress: 'Em Progresso', completed: 'Concluído', declined: 'Recusado',
}[s] || s)

const statusBadge = (s: string) => ({
  new: 'bg-bg-elevated text-text-muted border border-border-subtle',
  under_review: 'bg-status-warning bg-opacity-15 text-status-warning border border-status-warning border-opacity-30',
  planned: 'bg-status-info bg-opacity-15 text-status-info border border-status-info border-opacity-30',
  in_progress: 'bg-brand-neon bg-opacity-15 text-brand-neon border border-brand-neon border-opacity-30',
  completed: 'bg-status-success bg-opacity-15 text-status-success border border-status-success border-opacity-30',
  declined: 'bg-status-error bg-opacity-15 text-status-error border border-status-error border-opacity-30',
}[s] || '')

onMounted(() => fetchFeedbacks())
</script>
