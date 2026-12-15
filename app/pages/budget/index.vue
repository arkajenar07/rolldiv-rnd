<script setup lang="ts">
definePageMeta({
  middleware: 'auth',
  roles: ['DPI', 'Bendahara']
})

const { user } = useAuth()
const { visibleProjects } = useProjects()
const { getBudgetDetails, updateActualSpending } = useBudget()

const selectedProjectId = ref('')
const actualSpendingInput = ref(0)
const errorMessage = ref('')
const successMessage = ref('')

const budgetRows = computed(() => visibleProjects.value.map(project => ({
  project,
  ...getBudgetDetails(project)
})))

const totals = computed(() => {
  const planned = budgetRows.value.reduce((sum, row) => sum + row.plannedBudget, 0)
  const actual = budgetRows.value.reduce((sum, row) => sum + row.actualSpending, 0)
  return {
    planned,
    actual,
    remaining: planned - actual,
    utilization: planned > 0 ? (actual / planned) * 100 : actual === 0 ? 0 : null,
    overBudgetCount: budgetRows.value.filter(row => row.overBudget).length
  }
})

const selectedProject = computed(() =>
  visibleProjects.value.find(project => project.id === selectedProjectId.value)
)

const formatCurrency = (value: number) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0
  }).format(value)

const formatUtilization = (value: number | null) =>
  value === null ? '—' : `${value.toFixed(1)}%`

const utilizationWidth = (value: number | null) =>
  `${Math.min(value ?? 0, 100)}%`

const formatUpdatedAt = (value: string) => {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Waktu tidak valid'
  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short'
  }).format(date)
}

const editActualSpending = (projectId: string) => {
  const project = visibleProjects.value.find(item => item.id === projectId)
  if (!project) return

  selectedProjectId.value = projectId
  actualSpendingInput.value = getBudgetDetails(project).actualSpending
  errorMessage.value = ''
  successMessage.value = ''
}

const saveActualSpending = () => {
  if (!selectedProject.value || !user.value) return

  errorMessage.value = ''
  try {
    updateActualSpending(
      selectedProject.value.id,
      Number(actualSpendingInput.value),
      user.value.name
    )
    successMessage.value = `Realisasi ${selectedProject.value.name} berhasil diperbarui.`
    selectedProjectId.value = ''
  } catch (error) {
    errorMessage.value = error instanceof Error
      ? error.message
      : 'Realisasi anggaran gagal disimpan.'
  }
}
</script>

<template>
  <section class="budget-page">
    <header class="page-heading">
      <div>
        <h1>Anggaran Proker</h1>
        <p>
          {{ user?.role === 'Bendahara'
            ? 'Perbarui realisasi pengeluaran untuk setiap proker.'
            : 'Ringkasan rencana dan realisasi anggaran seluruh proker.' }}
        </p>
      </div>
    </header>

    <div class="summary-grid">
      <article class="summary-card">
        <span>Total anggaran rencana</span>
        <strong>{{ formatCurrency(totals.planned) }}</strong>
      </article>
      <article class="summary-card">
        <span>Total realisasi</span>
        <strong>{{ formatCurrency(totals.actual) }}</strong>
      </article>
      <article class="summary-card" :class="{ 'over-budget': totals.remaining < 0 }">
        <span>Sisa anggaran</span>
        <strong>{{ formatCurrency(totals.remaining) }}</strong>
      </article>
      <article class="summary-card">
        <span>Penggunaan anggaran</span>
        <strong>{{ formatUtilization(totals.utilization) }}</strong>
      </article>
    </div>

    <p v-if="totals.overBudgetCount" class="warning" role="status">
      {{ totals.overBudgetCount }} proker telah melebihi anggaran rencana.
    </p>
    <p v-if="successMessage" class="success" role="status">{{ successMessage }}</p>

    <form
      v-if="selectedProject && user?.role === 'Bendahara'"
      class="edit-form"
      @submit.prevent="saveActualSpending"
    >
      <div>
        <h2>Perbarui realisasi</h2>
        <p>{{ selectedProject.name }} · {{ selectedProject.subdivision }}</p>
      </div>
      <label>
        Total realisasi pengeluaran (Rp)
        <input
          v-model.number="actualSpendingInput"
          type="number"
          min="0"
          step="1"
          required
        >
      </label>
      <p v-if="errorMessage" class="error" role="alert">{{ errorMessage }}</p>
      <div class="form-actions">
        <button type="submit">Simpan realisasi</button>
        <button type="button" class="secondary" @click="selectedProjectId = ''">Batal</button>
      </div>
    </form>

    <div v-if="budgetRows.length" class="budget-list">
      <article v-for="row in budgetRows" :key="row.project.id" class="budget-card">
        <header class="budget-card-heading">
          <div>
            <NuxtLink :to="`/projects/${row.project.id}`">{{ row.project.name }}</NuxtLink>
            <p>{{ row.project.subdivision }} · PIC {{ row.project.pic }}</p>
          </div>
          <span v-if="row.overBudget" class="over-budget-label">Melebihi anggaran</span>
        </header>

        <dl class="budget-values">
          <div>
            <dt>Anggaran rencana</dt>
            <dd>{{ formatCurrency(row.plannedBudget) }}</dd>
          </div>
          <div>
            <dt>Realisasi</dt>
            <dd>{{ formatCurrency(row.actualSpending) }}</dd>
          </div>
          <div>
            <dt>Sisa anggaran</dt>
            <dd :class="{ negative: row.remainingBudget < 0 }">
              {{ formatCurrency(row.remainingBudget) }}
            </dd>
          </div>
          <div>
            <dt>Penggunaan</dt>
            <dd>{{ formatUtilization(row.utilizationPercent) }}</dd>
            <div v-if="row.utilizationPercent !== null" class="utilization-track">
              <span
                :class="{ danger: row.overBudget }"
                :style="{ width: utilizationWidth(row.utilizationPercent) }"
              ></span>
            </div>
          </div>
        </dl>

        <div class="budget-updated">
          <span>Update terakhir</span>
          <template v-if="row.record">
            <time :datetime="row.record.updatedAt">
              {{ formatUpdatedAt(row.record.updatedAt) }}
            </time>
            <small>oleh {{ row.record.updatedBy }}</small>
          </template>
          <span v-else>Belum diperbarui</span>
        </div>

        <button
          v-if="user?.role === 'Bendahara'"
          type="button"
          class="edit-button"
          @click="editActualSpending(row.project.id)"
        >
          Perbarui realisasi
        </button>
      </article>
    </div>
    <p v-else class="empty">Tidak ada proker yang dapat diakses.</p>
  </section>
</template>

<style scoped>
.budget-page { display:grid; gap:1rem; }
.page-heading h1 { margin:.15rem 0; }
.page-heading p:last-child { margin:.25rem 0 0; color:#64748b; }
.eyebrow { color:#2563eb; font-size:.75rem; font-weight:800; letter-spacing:.08em; text-transform:uppercase; }
.summary-grid { display:grid; grid-template-columns:repeat(4, minmax(0, 1fr)); gap:.75rem; }
.summary-card { display:grid; min-width:0; gap:.55rem; padding:1rem; border:1px solid #e5e7eb; border-radius:.75rem; background:white; }
.summary-card span { color:#64748b; font-size:.85rem; }
.summary-card strong { overflow-wrap:anywhere; color:#0f172a; font-size:1.15rem; }
.summary-card.over-budget strong, .negative { color:#b91c1c; }
.warning, .success { margin:0; border-radius:.6rem; padding:.75rem 1rem; }
.warning { background:#fff7ed; color:#c2410c; }
.success { background:#f0fdf4; color:#15803d; }
.edit-form { display:grid; grid-template-columns:1fr minmax(240px, .7fr); align-items:end; gap:.85rem; padding:1.1rem; border:1px solid #bfdbfe; border-radius:.75rem; background:#eff6ff; }
.edit-form h2 { margin:0; }
.edit-form p { margin:.25rem 0 0; color:#64748b; }
.edit-form label { display:grid; gap:.35rem; font-weight:700; }
.edit-form input { height:42px; border:1px solid #cbd5e1; border-radius:.5rem; padding:0 .7rem; font:inherit; }
.form-actions { display:flex; gap:.5rem; }
.form-actions button, .edit-button { border:0; border-radius:.5rem; background:#2563eb; color:white; padding:.6rem .8rem; font-weight:700; cursor:pointer; }
.form-actions .secondary { background:#64748b; }
.error { grid-column:1 / -1; color:#b91c1c !important; }
.budget-list { display:grid; grid-template-columns:repeat(2, minmax(0, 1fr)); gap:1rem; }
.budget-card { display:grid; min-width:0; gap:1rem; padding:1rem; border:1px solid #e5e7eb; border-radius:.85rem; background:white; }
.budget-card-heading { display:flex; min-width:0; justify-content:space-between; align-items:flex-start; gap:.75rem; }
.budget-card-heading > div { min-width:0; }
.budget-card-heading a { color:#1d4ed8; font-weight:800; overflow-wrap:anywhere; text-decoration:none; }
.budget-card-heading p { margin:.3rem 0 0; color:#64748b; font-size:.82rem; }
.budget-values { display:grid; grid-template-columns:repeat(2, minmax(0, 1fr)); gap:.8rem; margin:0; }
.budget-values div { min-width:0; }
.budget-values dt, .budget-updated > span:first-child { color:#64748b; font-size:.78rem; }
.budget-values dd { margin:.2rem 0 0; overflow-wrap:anywhere; color:#0f172a; font-size:.9rem; font-weight:700; }
.budget-updated { display:grid; gap:.2rem; border-top:1px solid #eef2f7; padding-top:.75rem; color:#334155; font-size:.82rem; }
.budget-updated small { color:#64748b; }
.over-budget-label { display:inline-block; border-radius:999px; background:#fee2e2; color:#b91c1c; padding:.2rem .5rem; font-size:.75rem; font-weight:800; }
.utilization-track { width:100px; height:6px; margin-top:.35rem; overflow:hidden; border-radius:999px; background:#e2e8f0; }
.utilization-track span { display:block; height:100%; background:#2563eb; }
.utilization-track span.danger { background:#dc2626; }
.empty { padding:1.5rem; color:#64748b; text-align:center; }
@media (max-width:850px) { .summary-grid { grid-template-columns:repeat(2, minmax(0, 1fr)); } }
@media (max-width:600px) {
  .budget-list { grid-template-columns:1fr; }
  .edit-form { grid-template-columns:1fr; padding:.9rem; }
  .summary-card { padding:.8rem; }
  .summary-card strong { font-size:1rem; }
  .form-actions { flex-wrap:wrap; }
}
</style>
