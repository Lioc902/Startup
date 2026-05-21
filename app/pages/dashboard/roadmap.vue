<template>
  <div class="flex flex-col h-full overflow-hidden animate-fade-in">
    <!-- Header -->
    <div class="flex items-center justify-between px-6 py-5 border-b border-border-subtle flex-shrink-0">
      <div>
        <h1 class="text-text-primary font-bold text-2xl">Roadmap de Produto</h1>
        <p class="text-text-secondary text-sm mt-1">Arraste os cards para mover entre etapas</p>
      </div>
      <div class="flex items-center gap-3">
        <button class="btn-ghost text-sm" @click="showFeedbackPanel = !showFeedbackPanel">
          <MessageCircleIcon class="w-4 h-4 mr-1.5" />
          Feedbacks ({{ feedbacks.length }})
        </button>
        <button class="btn-neon text-sm" @click="openNewItemModal">
          <PlusIcon class="w-4 h-4 mr-1.5" />
          Nova Feature
        </button>
      </div>
    </div>

    <div class="flex flex-1 overflow-hidden">
      <!-- Kanban Board -->
      <div class="flex-1 overflow-x-auto p-6">
        <div class="flex gap-4 h-full min-w-max">
          <div
            v-for="col in KANBAN_COLUMNS"
            :key="col.id"
            class="kanban-col w-72 flex-shrink-0"
            @dragover.prevent
            @drop="onDrop($event, col.id)"
          >
            <!-- Column Header -->
            <div class="flex items-center justify-between mb-1">
              <div class="flex items-center gap-2">
                <div :class="['w-2.5 h-2.5 rounded-full', colDot(col.id)]" />
                <h3 :class="['font-semibold text-sm', col.color]">{{ col.label }}</h3>
                <span class="text-text-muted text-xs bg-bg-elevated px-1.5 py-0.5 rounded-full">
                  {{ (itemsByStatus[col.id] || []).length }}
                </span>
              </div>
              <button
                class="p-1 text-text-muted hover:text-brand-neon hover:bg-bg-elevated rounded-lg transition-all"
                @click="openNewItemModal(col.id)"
              >
                <PlusIcon class="w-3.5 h-3.5" />
              </button>
            </div>

            <!-- Cards -->
            <div class="flex-1 space-y-3 overflow-y-auto">
              <div
                v-for="item in (itemsByStatus[col.id] || [])"
                :key="item.id"
                class="kanban-card"
                draggable="true"
                @dragstart="onDragStart($event, item)"
              >
                <!-- Priority badge -->
                <div class="flex items-center justify-between mb-2">
                  <span :class="['badge text-xs', priorityBadge(item.priority)]">
                    {{ priorityLabel(item.priority) }}
                  </span>
                  <button
                    class="p-1 text-text-muted hover:text-text-primary hover:bg-bg-card rounded-lg transition-all opacity-0 group-hover:opacity-100"
                    @click="editItem(item)"
                  >
                    <MoreHorizontalIcon class="w-3.5 h-3.5" />
                  </button>
                </div>

                <!-- Title -->
                <h4 class="text-text-primary text-sm font-medium leading-snug mb-2">{{ item.title }}</h4>

                <!-- Description -->
                <p v-if="item.description" class="text-text-muted text-xs leading-relaxed mb-3 line-clamp-2">
                  {{ item.description }}
                </p>

                <!-- Footer -->
                <div class="flex items-center justify-between pt-2 border-t border-border-subtle">
                  <div class="flex items-center gap-1.5">
                    <div v-if="item.feedbacks" class="flex items-center gap-1 text-text-muted">
                      <ThumbsUpIcon class="w-3 h-3" />
                      <span class="text-xs">{{ item.feedbacks.votes || 0 }}</span>
                    </div>
                    <div v-if="item.tags?.length" class="flex gap-1">
                      <span
                        v-for="tag in item.tags.slice(0, 2)"
                        :key="tag"
                        class="text-xs px-1.5 py-0.5 bg-bg-card rounded text-text-muted"
                      >
                        {{ tag }}
                      </span>
                    </div>
                  </div>
                  <div v-if="item.target_date" class="flex items-center gap-1 text-text-muted">
                    <CalendarIcon class="w-3 h-3" />
                    <span class="text-xs">{{ formatDate(item.target_date) }}</span>
                  </div>
                </div>
              </div>

              <!-- Empty state -->
              <div
                v-if="!(itemsByStatus[col.id] || []).length"
                class="flex flex-col items-center justify-center py-8 text-center border-2 border-dashed border-border-subtle rounded-xl"
              >
                <p class="text-text-muted text-xs">Arraste um card aqui</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Feedback Side Panel -->
      <Transition name="slide-panel">
        <div v-if="showFeedbackPanel" class="w-80 flex-shrink-0 border-l border-border-subtle bg-bg-card flex flex-col">
          <div class="flex items-center justify-between p-4 border-b border-border-subtle">
            <h3 class="text-text-primary font-semibold text-sm">Feedbacks dos Clientes</h3>
            <button class="text-text-muted hover:text-text-primary" @click="showFeedbackPanel = false">
              <XIcon class="w-4 h-4" />
            </button>
          </div>

          <!-- Add feedback -->
          <div class="p-3 border-b border-border-subtle">
            <button class="btn-neon-outline w-full text-sm py-2" @click="showNewFeedbackForm = !showNewFeedbackForm">
              <PlusIcon class="w-4 h-4 mr-1.5" />
              Novo Feedback
            </button>
            <div v-if="showNewFeedbackForm" class="mt-3 space-y-2">
              <input v-model="newFeedback.title" type="text" placeholder="Título do feedback" class="input-dark text-sm" />
              <textarea v-model="newFeedback.description" placeholder="Descrição..." rows="2" class="input-dark text-sm resize-none" />
              <div class="flex gap-2">
                <button class="btn-ghost text-xs flex-1 py-1.5" @click="showNewFeedbackForm = false">Cancelar</button>
                <button class="btn-neon text-xs flex-1 py-1.5" @click="submitFeedback">Salvar</button>
              </div>
            </div>
          </div>

          <!-- Feedback list -->
          <div class="flex-1 overflow-y-auto p-3 space-y-2">
            <div
              v-for="fb in feedbacks"
              :key="fb.id"
              class="p-3 bg-bg-elevated rounded-xl border border-border-subtle hover:border-brand-dark-green transition-all"
            >
              <div class="flex items-start justify-between gap-2 mb-1.5">
                <p class="text-text-primary text-xs font-medium leading-snug">{{ fb.title }}</p>
                <button
                  class="flex items-center gap-1 text-text-muted hover:text-brand-neon transition-colors flex-shrink-0"
                  @click="voteFeedback(fb.id)"
                >
                  <ThumbsUpIcon class="w-3.5 h-3.5" />
                  <span class="text-xs font-medium">{{ fb.votes || 0 }}</span>
                </button>
              </div>
              <p v-if="fb.description" class="text-text-muted text-xs line-clamp-2 mb-2">{{ fb.description }}</p>
              <div class="flex items-center justify-between">
                <span :class="['badge text-xs', categoryBadge(fb.category)]">{{ fb.category }}</span>
                <button
                  class="text-xs text-brand-neon hover:underline"
                  @click="promoteToRoadmap(fb)"
                >
                  + Roadmap
                </button>
              </div>
            </div>
          </div>
        </div>
      </Transition>
    </div>

    <!-- New Item Modal -->
    <Teleport to="body">
      <div v-if="showNewItemModal" class="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4" @click.self="showNewItemModal = false">
        <div class="card w-full max-w-lg p-6 animate-fade-in">
          <div class="flex items-center justify-between mb-5">
            <h3 class="text-text-primary font-semibold text-lg">{{ editingItem ? 'Editar Item' : 'Nova Feature' }}</h3>
            <button class="text-text-muted hover:text-text-primary" @click="showNewItemModal = false">
              <XIcon class="w-5 h-5" />
            </button>
          </div>

          <div class="space-y-4">
            <div>
              <label class="block text-text-secondary text-sm font-medium mb-1.5">Título *</label>
              <input v-model="itemForm.title" type="text" placeholder="Ex: Integração com WhatsApp" class="input-dark" />
            </div>
            <div>
              <label class="block text-text-secondary text-sm font-medium mb-1.5">Descrição</label>
              <textarea v-model="itemForm.description" placeholder="Descreva a feature..." rows="3" class="input-dark resize-none" />
            </div>
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block text-text-secondary text-sm font-medium mb-1.5">Status</label>
                <select v-model="itemForm.status" class="input-dark">
                  <option v-for="col in KANBAN_COLUMNS" :key="col.id" :value="col.id">{{ col.label }}</option>
                </select>
              </div>
              <div>
                <label class="block text-text-secondary text-sm font-medium mb-1.5">Prioridade</label>
                <select v-model="itemForm.priority" class="input-dark">
                  <option value="low">Baixa</option>
                  <option value="medium">Média</option>
                  <option value="high">Alta</option>
                  <option value="critical">Crítica</option>
                </select>
              </div>
            </div>
            <div>
              <label class="block text-text-secondary text-sm font-medium mb-1.5">Data Alvo</label>
              <input v-model="itemForm.target_date" type="date" class="input-dark" />
            </div>
          </div>

          <div class="flex gap-3 mt-6">
            <button class="btn-ghost flex-1" @click="showNewItemModal = false">Cancelar</button>
            <button class="btn-neon flex-1" :disabled="!itemForm.title" @click="saveItem">
              {{ editingItem ? 'Salvar Alterações' : 'Criar Feature' }}
            </button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import {
  PlusIcon,
  MessageCircleIcon,
  XIcon,
  ThumbsUpIcon,
  CalendarIcon,
  MoreHorizontalIcon,
} from 'lucide-vue-next'
import dayjs from 'dayjs'

definePageMeta({ layout: 'dashboard' })

const {
  roadmapItems,
  feedbacks,
  loading,
  KANBAN_COLUMNS,
  itemsByStatus,
  fetchRoadmap,
  fetchFeedbacks,
  createRoadmapItem,
  updateRoadmapItem,
  moveItem,
  createFeedback,
  voteFeedback,
} = useRoadmap()

const showFeedbackPanel = ref(false)
const showNewItemModal = ref(false)
const showNewFeedbackForm = ref(false)
const editingItem = ref<any>(null)
const draggedItem = ref<any>(null)

const itemForm = reactive({
  title: '',
  description: '',
  status: 'backlog',
  priority: 'medium',
  target_date: '',
})

const newFeedback = reactive({ title: '', description: '' })

const openNewItemModal = (defaultStatus?: string) => {
  editingItem.value = null
  Object.assign(itemForm, { title: '', description: '', status: defaultStatus || 'backlog', priority: 'medium', target_date: '' })
  showNewItemModal.value = true
}

const editItem = (item: any) => {
  editingItem.value = item
  Object.assign(itemForm, {
    title: item.title,
    description: item.description || '',
    status: item.status,
    priority: item.priority,
    target_date: item.target_date || '',
  })
  showNewItemModal.value = true
}

const saveItem = async () => {
  if (!itemForm.title) return
  if (editingItem.value) {
    await updateRoadmapItem(editingItem.value.id, { ...itemForm })
  } else {
    await createRoadmapItem({ ...itemForm })
  }
  showNewItemModal.value = false
}

const submitFeedback = async () => {
  if (!newFeedback.title) return
  await createFeedback({ ...newFeedback, category: 'feature' })
  Object.assign(newFeedback, { title: '', description: '' })
  showNewFeedbackForm.value = false
}

const promoteToRoadmap = async (fb: any) => {
  await createRoadmapItem({
    title: fb.title,
    description: fb.description,
    status: 'backlog',
    priority: 'medium',
    feedback_id: fb.id,
  })
}

// Drag & Drop
const onDragStart = (event: DragEvent, item: any) => {
  draggedItem.value = item
  event.dataTransfer?.setData('text/plain', item.id)
}

const onDrop = async (event: DragEvent, newStatus: string) => {
  event.preventDefault()
  if (!draggedItem.value) return
  const item = draggedItem.value
  if (item.status !== newStatus) {
    const colItems = itemsByStatus.value[newStatus] || []
    await moveItem(item.id, newStatus, colItems.length)
  }
  draggedItem.value = null
}

const colDot = (status: string) => {
  const map: Record<string, string> = {
    backlog: 'bg-text-muted',
    planned: 'bg-status-info',
    in_progress: 'bg-status-warning',
    in_review: 'bg-brand-neon',
    completed: 'bg-status-success',
    cancelled: 'bg-status-error',
  }
  return map[status] || 'bg-text-muted'
}

const priorityLabel = (p: string) => ({ low: 'Baixa', medium: 'Média', high: 'Alta', critical: 'Crítica' }[p] || p)
const priorityBadge = (p: string) => ({
  low: 'bg-bg-elevated text-text-muted border border-border-subtle',
  medium: 'bg-status-info bg-opacity-15 text-status-info border border-status-info border-opacity-30',
  high: 'bg-status-warning bg-opacity-15 text-status-warning border border-status-warning border-opacity-30',
  critical: 'bg-status-error bg-opacity-15 text-status-error border border-status-error border-opacity-30',
}[p] || '')

const categoryBadge = (c: string) => ({
  feature: 'badge-neon',
  bug: 'badge-error',
  improvement: 'badge-info',
  question: 'badge-warning',
}[c] || 'bg-bg-elevated text-text-muted')

const formatDate = (d: string) => dayjs(d).format('DD/MM')

onMounted(() => {
  fetchRoadmap()
  fetchFeedbacks()
})
</script>

<style scoped>
.slide-panel-enter-active,
.slide-panel-leave-active {
  transition: transform 0.3s ease, opacity 0.3s ease;
}
.slide-panel-enter-from,
.slide-panel-leave-to {
  transform: translateX(100%);
  opacity: 0;
}
</style>
