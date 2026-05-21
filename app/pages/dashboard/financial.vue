<template>
  <div class="p-6 space-y-6 animate-fade-in">
    <!-- Header -->
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-text-primary font-bold text-2xl">Financeiro</h1>
        <p class="text-text-secondary text-sm mt-1">Controle de fluxo de caixa e lançamentos</p>
      </div>
      <div class="flex items-center gap-3">
        <select v-model="selectedMonth" class="input-dark text-sm py-2 w-44">
          <option v-for="m in months" :key="m.value" :value="m.value">{{ m.label }}</option>
        </select>
        <button class="btn-neon text-sm" @click="openModal()">
          <PlusIcon class="w-4 h-4 mr-1.5" />
          Novo Lançamento
        </button>
      </div>
    </div>

    <!-- KPI Cards -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <div class="card p-5 border-brand-dark-green border-opacity-40">
        <div class="flex items-center justify-between mb-3">
          <div class="p-2 rounded-xl bg-status-success bg-opacity-10">
            <TrendingUpIcon class="w-5 h-5 text-status-success" />
          </div>
          <span class="text-status-success text-xs font-semibold">+12%</span>
        </div>
        <p class="text-text-primary font-bold text-2xl">{{ fmt(totalIncome) }}</p>
        <p class="text-text-muted text-xs mt-0.5">Receitas do mês</p>
      </div>
      <div class="card p-5">
        <div class="flex items-center justify-between mb-3">
          <div class="p-2 rounded-xl bg-status-error bg-opacity-10">
            <TrendingDownIcon class="w-5 h-5 text-status-error" />
          </div>
          <span class="text-status-error text-xs font-semibold">+5%</span>
        </div>
        <p class="text-text-primary font-bold text-2xl">{{ fmt(totalExpense) }}</p>
        <p class="text-text-muted text-xs mt-0.5">Despesas do mês</p>
      </div>
      <div class="card p-5">
        <div class="flex items-center justify-between mb-3">
          <div :class="['p-2 rounded-xl', balance >= 0 ? 'bg-brand-neon bg-opacity-10' : 'bg-status-error bg-opacity-10']">
            <DollarSignIcon :class="['w-5 h-5', balance >= 0 ? 'text-brand-neon' : 'text-status-error']" />
          </div>
          <span :class="['text-xs font-semibold', balance >= 0 ? 'text-brand-neon' : 'text-status-error']">
            {{ balance >= 0 ? 'Positivo' : 'Negativo' }}
          </span>
        </div>
        <p :class="['font-bold text-2xl', balance >= 0 ? 'text-brand-neon' : 'text-status-error']">{{ fmt(balance) }}</p>
        <p class="text-text-muted text-xs mt-0.5">Lucro líquido</p>
      </div>
      <div class="card p-5">
        <div class="flex items-center justify-between mb-3">
          <div class="p-2 rounded-xl bg-status-warning bg-opacity-10">
            <ClockIcon class="w-5 h-5 text-status-warning" />
          </div>
        </div>
        <p class="text-text-primary font-bold text-2xl">{{ fmt(pendingAmount) }}</p>
        <p class="text-text-muted text-xs mt-0.5">A receber/pagar</p>
      </div>
    </div>

    <!-- Charts Row -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <!-- Bar chart simulado -->
      <div class="lg:col-span-2 card p-5">
        <div class="flex items-center justify-between mb-4">
          <h3 class="text-text-primary font-semibold">Fluxo de Caixa — Últimos 6 meses</h3>
        </div>
        <div class="flex items-end gap-3 h-40">
          <div v-for="(m, i) in chartData" :key="i" class="flex-1 flex flex-col items-center gap-1">
            <div class="w-full flex flex-col gap-0.5">
              <div class="w-full rounded-t bg-status-success bg-opacity-70 hover:bg-opacity-100 transition-all" :style="{ height: (m.income / maxChart * 80) + 'px' }" :title="`Receita: ${fmt(m.income)}`" />
              <div class="w-full rounded-b bg-status-error bg-opacity-70 hover:bg-opacity-100 transition-all" :style="{ height: (m.expense / maxChart * 80) + 'px' }" :title="`Despesa: ${fmt(m.expense)}`" />
            </div>
            <span class="text-text-muted text-xs">{{ m.label }}</span>
          </div>
        </div>
        <div class="flex items-center gap-4 mt-3">
          <div class="flex items-center gap-1.5"><div class="w-3 h-3 rounded bg-status-success bg-opacity-70" /><span class="text-text-muted text-xs">Receitas</span></div>
          <div class="flex items-center gap-1.5"><div class="w-3 h-3 rounded bg-status-error bg-opacity-70" /><span class="text-text-muted text-xs">Despesas</span></div>
        </div>
      </div>

      <!-- Categorias -->
      <div class="card p-5">
        <h3 class="text-text-primary font-semibold mb-4">Despesas por Categoria</h3>
        <div class="space-y-3">
          <div v-for="cat in expenseByCategory" :key="cat.label">
            <div class="flex items-center justify-between mb-1">
              <span class="text-text-secondary text-xs">{{ cat.label }}</span>
              <span class="text-text-primary text-xs font-medium">{{ fmt(cat.amount) }}</span>
            </div>
            <div class="h-1.5 bg-bg-elevated rounded-full overflow-hidden">
              <div class="h-full rounded-full bg-brand-neon transition-all duration-700" :style="{ width: cat.pct + '%', opacity: 0.4 + cat.pct / 100 * 0.6 }" />
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Filters + Table -->
    <div class="card overflow-hidden">
      <div class="flex items-center gap-3 p-4 border-b border-border-subtle">
        <div class="flex gap-1 bg-bg-elevated p-1 rounded-xl">
          <button v-for="t in typeFilters" :key="t.id" :class="['px-3 py-1.5 rounded-lg text-xs font-medium transition-all', typeFilter === t.id ? 'bg-brand-neon text-bg-main' : 'text-text-secondary hover:text-text-primary']" @click="typeFilter = t.id">{{ t.label }}</button>
        </div>
        <select v-model="statusFilter" class="input-dark text-sm py-1.5 w-36">
          <option value="">Todos status</option>
          <option value="paid">Pago</option>
          <option value="pending">Pendente</option>
          <option value="overdue">Vencido</option>
        </select>
        <select v-model="categoryFilter" class="input-dark text-sm py-1.5 w-40">
          <option value="">Todas categorias</option>
          <option v-for="c in categories" :key="c.id" :value="c.id">{{ c.label }}</option>
        </select>
        <div class="ml-auto text-text-muted text-xs">{{ filteredTx.length }} lançamentos</div>
      </div>

      <table class="w-full">
        <thead>
          <tr class="border-b border-border-subtle">
            <th class="text-left text-text-muted text-xs font-semibold uppercase tracking-wider px-5 py-3">Descrição</th>
            <th class="text-left text-text-muted text-xs font-semibold uppercase tracking-wider px-5 py-3 hidden md:table-cell">Categoria</th>
            <th class="text-left text-text-muted text-xs font-semibold uppercase tracking-wider px-5 py-3 hidden lg:table-cell">Vencimento</th>
            <th class="text-left text-text-muted text-xs font-semibold uppercase tracking-wider px-5 py-3">Valor</th>
            <th class="text-left text-text-muted text-xs font-semibold uppercase tracking-wider px-5 py-3">Status</th>
            <th class="px-5 py-3" />
          </tr>
        </thead>
        <tbody>
          <tr v-for="tx in filteredTx" :key="tx.id" class="border-b border-border-subtle hover:bg-bg-elevated transition-colors group">
            <td class="px-5 py-3.5">
              <div class="flex items-center gap-3">
                <div :class="['w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0', tx.type === 'income' ? 'bg-status-success bg-opacity-10' : 'bg-status-error bg-opacity-10']">
                  <component :is="tx.type === 'income' ? ArrowDownLeftIcon : ArrowUpRightIcon" :class="['w-4 h-4', tx.type === 'income' ? 'text-status-success' : 'text-status-error']" />
                </div>
                <div>
                  <p class="text-text-primary text-sm font-medium">{{ tx.description }}</p>
                  <p v-if="tx.recurrence !== 'none'" class="text-text-muted text-xs">Recorrente · {{ tx.recurrence }}</p>
                </div>
              </div>
            </td>
            <td class="px-5 py-3.5 hidden md:table-cell">
              <span class="badge text-xs bg-bg-elevated text-text-secondary border border-border-subtle">{{ categoryLabel(tx.category) }}</span>
            </td>
            <td class="px-5 py-3.5 hidden lg:table-cell">
              <p :class="['text-sm', isOverdue(tx) ? 'text-status-error' : 'text-text-secondary']">{{ formatDate(tx.due_date) }}</p>
            </td>
            <td class="px-5 py-3.5">
              <p :class="['font-semibold text-sm', tx.type === 'income' ? 'text-status-success' : 'text-status-error']">
                {{ tx.type === 'income' ? '+' : '-' }}{{ fmt(tx.amount) }}
              </p>
            </td>
            <td class="px-5 py-3.5">
              <span :class="['badge text-xs', statusBadge(tx.status)]">
                <span :class="['w-1.5 h-1.5 rounded-full', statusDot(tx.status)]" />
                {{ statusLabel(tx.status) }}
              </span>
            </td>
            <td class="px-5 py-3.5">
              <div class="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button v-if="tx.status === 'pending'" class="p-1.5 text-text-muted hover:text-status-success hover:bg-bg-card rounded-lg transition-all" title="Marcar como pago" @click="markPaid(tx)">
                  <CheckIcon class="w-3.5 h-3.5" />
                </button>
                <button class="p-1.5 text-text-muted hover:text-brand-neon hover:bg-bg-card rounded-lg transition-all" title="Editar" @click="openModal(tx)">
                  <EditIcon class="w-3.5 h-3.5" />
                </button>
                <button class="p-1.5 text-text-muted hover:text-status-error hover:bg-bg-card rounded-lg transition-all" title="Excluir" @click="deleteTx(tx.id)">
                  <TrashIcon class="w-3.5 h-3.5" />
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
      <div v-if="filteredTx.length === 0" class="flex flex-col items-center justify-center py-12 text-center">
        <DollarSignIcon class="w-10 h-10 text-text-muted mb-3" />
        <p class="text-text-secondary text-sm font-medium">Nenhum lançamento encontrado</p>
      </div>
    </div>

    <!-- Modal -->
    <Teleport to="body">
      <div v-if="showModal" class="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4" @click.self="showModal = false">
        <div class="card w-full max-w-lg p-6 animate-fade-in">
          <div class="flex items-center justify-between mb-5">
            <h3 class="text-text-primary font-semibold text-lg">{{ editingTx ? 'Editar Lançamento' : 'Novo Lançamento' }}</h3>
            <button class="text-text-muted hover:text-text-primary" @click="showModal = false"><XIcon class="w-5 h-5" /></button>
          </div>
          <div class="space-y-4">
            <!-- Tipo -->
            <div class="grid grid-cols-2 gap-2">
              <button :class="['p-3 rounded-xl border-2 text-sm font-medium transition-all flex items-center justify-center gap-2', txForm.type === 'income' ? 'border-status-success bg-status-success bg-opacity-10 text-status-success' : 'border-border-subtle text-text-muted hover:border-status-success']" @click="txForm.type = 'income'">
                <ArrowDownLeftIcon class="w-4 h-4" /> Receita
              </button>
              <button :class="['p-3 rounded-xl border-2 text-sm font-medium transition-all flex items-center justify-center gap-2', txForm.type === 'expense' ? 'border-status-error bg-status-error bg-opacity-10 text-status-error' : 'border-border-subtle text-text-muted hover:border-status-error']" @click="txForm.type = 'expense'">
                <ArrowUpRightIcon class="w-4 h-4" /> Despesa
              </button>
            </div>
            <div>
              <label class="block text-text-secondary text-sm font-medium mb-1.5">Descrição *</label>
              <input v-model="txForm.description" type="text" placeholder="Ex: Assinatura AWS" class="input-dark" />
            </div>
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block text-text-secondary text-sm font-medium mb-1.5">Valor (R$) *</label>
                <input v-model="txForm.amount" type="number" step="0.01" placeholder="0,00" class="input-dark" />
              </div>
              <div>
                <label class="block text-text-secondary text-sm font-medium mb-1.5">Vencimento</label>
                <input v-model="txForm.due_date" type="date" class="input-dark" />
              </div>
            </div>
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block text-text-secondary text-sm font-medium mb-1.5">Categoria</label>
                <select v-model="txForm.category" class="input-dark">
                  <option v-for="c in categories" :key="c.id" :value="c.id">{{ c.label }}</option>
                </select>
              </div>
              <div>
                <label class="block text-text-secondary text-sm font-medium mb-1.5">Recorrência</label>
                <select v-model="txForm.recurrence" class="input-dark">
                  <option value="none">Única</option>
                  <option value="weekly">Semanal</option>
                  <option value="monthly">Mensal</option>
                  <option value="yearly">Anual</option>
                </select>
              </div>
            </div>
            <div>
              <label class="block text-text-secondary text-sm font-medium mb-1.5">Status</label>
              <select v-model="txForm.status" class="input-dark">
                <option value="pending">Pendente</option>
                <option value="paid">Pago</option>
                <option value="overdue">Vencido</option>
                <option value="cancelled">Cancelado</option>
              </select>
            </div>
            <div>
              <label class="block text-text-secondary text-sm font-medium mb-1.5">Observações</label>
              <textarea v-model="txForm.notes" rows="2" placeholder="Notas adicionais..." class="input-dark resize-none" />
            </div>
          </div>
          <div class="flex gap-3 mt-6">
            <button class="btn-ghost flex-1" @click="showModal = false">Cancelar</button>
            <button class="btn-neon flex-1" :disabled="!txForm.description || !txForm.amount" @click="saveTx">
              {{ editingTx ? 'Salvar' : 'Lançar' }}
            </button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import {
  PlusIcon, TrendingUpIcon, TrendingDownIcon, DollarSignIcon, ClockIcon,
  ArrowDownLeftIcon, ArrowUpRightIcon, CheckIcon, EditIcon, TrashIcon, XIcon,
} from 'lucide-vue-next'
import dayjs from 'dayjs'

definePageMeta({ layout: 'dashboard' })

const selectedMonth = ref('2026-05')
const typeFilter = ref('all')
const statusFilter = ref('')
const categoryFilter = ref('')
const showModal = ref(false)
const editingTx = ref<any>(null)

const months = Array.from({ length: 12 }, (_, i) => {
  const d = dayjs().subtract(i, 'month')
  return { value: d.format('YYYY-MM'), label: d.format('MMMM YYYY') }
})

const categories = [
  { id: 'salary', label: 'Salários' },
  { id: 'infrastructure', label: 'Infraestrutura' },
  { id: 'marketing', label: 'Marketing' },
  { id: 'tax', label: 'Impostos' },
  { id: 'supplier', label: 'Fornecedores' },
  { id: 'service', label: 'Serviços' },
  { id: 'product_sale', label: 'Venda de Produto' },
  { id: 'subscription', label: 'Assinatura' },
  { id: 'other', label: 'Outros' },
]

const typeFilters = [
  { id: 'all', label: 'Todos' },
  { id: 'income', label: 'Receitas' },
  { id: 'expense', label: 'Despesas' },
]

const transactions = ref([
  { id: '1', type: 'income', category: 'subscription', description: 'Assinatura Plano Growth — Cliente A', amount: 2490, status: 'paid', due_date: '2026-05-01', recurrence: 'monthly', notes: '' },
  { id: '2', type: 'income', category: 'product_sale', description: 'Venda de Licenças — Lote 05/2026', amount: 8750, status: 'paid', due_date: '2026-05-10', recurrence: 'none', notes: '' },
  { id: '3', type: 'income', category: 'service', description: 'Consultoria de Implementação', amount: 3200, status: 'pending', due_date: '2026-05-28', recurrence: 'none', notes: '' },
  { id: '4', type: 'expense', category: 'infrastructure', description: 'AWS / Cloudflare — Maio 2026', amount: 890, status: 'paid', due_date: '2026-05-05', recurrence: 'monthly', notes: '' },
  { id: '5', type: 'expense', category: 'salary', description: 'Folha de Pagamento — Maio 2026', amount: 12400, status: 'paid', due_date: '2026-05-05', recurrence: 'monthly', notes: '' },
  { id: '6', type: 'expense', category: 'marketing', description: 'Google Ads — Campanha Maio', amount: 1200, status: 'paid', due_date: '2026-05-15', recurrence: 'monthly', notes: '' },
  { id: '7', type: 'expense', category: 'supplier', description: 'Licença Twilio WhatsApp API', amount: 450, status: 'pending', due_date: '2026-05-30', recurrence: 'monthly', notes: '' },
  { id: '8', type: 'income', category: 'subscription', description: 'Assinatura Plano Enterprise — Cliente B', amount: 4990, status: 'pending', due_date: '2026-05-31', recurrence: 'monthly', notes: '' },
])

const txForm = reactive({ type: 'expense', description: '', amount: '', category: 'other', status: 'pending', due_date: '', recurrence: 'none', notes: '' })

const filteredTx = computed(() => {
  let list = transactions.value
  if (typeFilter.value !== 'all') list = list.filter(t => t.type === typeFilter.value)
  if (statusFilter.value) list = list.filter(t => t.status === statusFilter.value)
  if (categoryFilter.value) list = list.filter(t => t.category === categoryFilter.value)
  return list
})

const totalIncome = computed(() => transactions.value.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0))
const totalExpense = computed(() => transactions.value.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0))
const balance = computed(() => totalIncome.value - totalExpense.value)
const pendingAmount = computed(() => transactions.value.filter(t => t.status === 'pending').reduce((s, t) => s + t.amount, 0))

const chartData = [
  { label: 'Dez', income: 12000, expense: 9800 },
  { label: 'Jan', income: 14500, expense: 11200 },
  { label: 'Fev', income: 13200, expense: 10500 },
  { label: 'Mar', income: 16800, expense: 12400 },
  { label: 'Abr', income: 15400, expense: 13100 },
  { label: 'Mai', income: totalIncome.value, expense: totalExpense.value },
]
const maxChart = computed(() => Math.max(...chartData.map(d => Math.max(d.income, d.expense))))

const expenseByCategory = computed(() => {
  const expenses = transactions.value.filter(t => t.type === 'expense')
  const total = expenses.reduce((s, t) => s + t.amount, 0)
  const grouped: Record<string, number> = {}
  expenses.forEach(t => { grouped[t.category] = (grouped[t.category] || 0) + t.amount })
  return Object.entries(grouped).map(([id, amount]) => ({
    label: categories.find(c => c.id === id)?.label || id,
    amount,
    pct: total > 0 ? Math.round(amount / total * 100) : 0,
  })).sort((a, b) => b.amount - a.amount)
})

const fmt = (v: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(v)
const formatDate = (d: string) => d ? dayjs(d).format('DD/MM/YYYY') : '—'
const isOverdue = (tx: any) => tx.status === 'pending' && tx.due_date && dayjs(tx.due_date).isBefore(dayjs(), 'day')
const categoryLabel = (id: string) => categories.find(c => c.id === id)?.label || id
const statusLabel = (s: string) => ({ paid: 'Pago', pending: 'Pendente', overdue: 'Vencido', cancelled: 'Cancelado' }[s] || s)
const statusBadge = (s: string) => ({ paid: 'bg-status-success bg-opacity-15 text-status-success border border-status-success border-opacity-30', pending: 'bg-status-warning bg-opacity-15 text-status-warning border border-status-warning border-opacity-30', overdue: 'bg-status-error bg-opacity-15 text-status-error border border-status-error border-opacity-30', cancelled: 'bg-bg-elevated text-text-muted border border-border-subtle' }[s] || '')
const statusDot = (s: string) => ({ paid: 'bg-status-success', pending: 'bg-status-warning', overdue: 'bg-status-error', cancelled: 'bg-text-muted' }[s] || 'bg-text-muted')

const openModal = (tx?: any) => {
  editingTx.value = tx || null
  if (tx) Object.assign(txForm, { ...tx, amount: String(tx.amount) })
  else Object.assign(txForm, { type: 'expense', description: '', amount: '', category: 'other', status: 'pending', due_date: '', recurrence: 'none', notes: '' })
  showModal.value = true
}

const saveTx = () => {
  if (editingTx.value) {
    const idx = transactions.value.findIndex(t => t.id === editingTx.value.id)
    if (idx !== -1) transactions.value[idx] = { ...transactions.value[idx], ...txForm, amount: parseFloat(String(txForm.amount)) }
  } else {
    transactions.value.unshift({ id: String(Date.now()), ...txForm, amount: parseFloat(String(txForm.amount)) } as any)
  }
  showModal.value = false
}

const markPaid = (tx: any) => { tx.status = 'paid'; tx.paid_at = new Date().toISOString() }
const deleteTx = (id: string) => { transactions.value = transactions.value.filter(t => t.id !== id) }
</script>
