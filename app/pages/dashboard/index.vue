<script setup lang="ts">
import StatCard from '~/components/dashboard/StatCard.vue'
import ProjectStatusBadge from '~/components/projects/ProjectStatusBadge.vue'
import type { TimelineStatus } from '~/types'
import { getProjectTimeline } from '~/utils/project-status'

definePageMeta({
  middleware: 'auth',
  roles: ['DPI', 'Manager/PIC', 'Bendahara']
})

const { user } = useAuth()
const { visibleProjects, getProject } = useProjects()
const { recentUpdates } = useProgressUpdates()

const selectedSubdivision = ref('All')
const selectedStatus = ref('All')
const statuses: TimelineStatus[] = ['On Track', 'Berisiko', 'Terlambat', 'Selesai']

const subdivisions = computed(() =>
  [...new Set(visibleProjects.value.map(project => project.subdivision))].sort()
)

const monitoringProjects = computed(() => visibleProjects.value.map(project => {
  const latestUpdate = recentUpdates.value.find(update => update.projectId === project.id)
  return {
    project,
    latestUpdate,
    timeline: getProjectTimeline(project, latestUpdate)
  }
}))

const filteredProjects = computed(() => monitoringProjects.value.filter(item => {
  const matchesSubdivision = selectedSubdivision.value === 'All' ||
    item.project.subdivision === selectedSubdivision.value
  const matchesStatus = selectedStatus.value === 'All' ||
    item.timeline.status === selectedStatus.value
  return matchesSubdivision && matchesStatus
}))

const statusCounts = computed(() => {
  const counts: Record<TimelineStatus, number> = {
    'On Track': 0,
    Berisiko: 0,
    Terlambat: 0,
    Selesai: 0
  }

  for (const item of filteredProjects.value) {
    counts[item.timeline.status] += 1
  }

  return counts
})

const averageProgress = computed(() => {
  if (filteredProjects.value.length === 0) return 0
  const total = filteredProjects.value.reduce(
    (sum, item) => sum + item.project.progress,
    0
  )
  return Math.round((total / filteredProjects.value.length) * 10) / 10
})

const attentionProjects = computed(() => filteredProjects.value
  .filter(item => item.timeline.status === 'Berisiko' || item.timeline.status === 'Terlambat')
  .sort((a, b) => {
    if (a.timeline.status === b.timeline.status) {
      return String(a.project.deadline ?? '').localeCompare(String(b.project.deadline ?? ''))
    }
    return a.timeline.status === 'Terlambat' ? -1 : 1
  }))

const isValidDateOnly = (value: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const year = Number(value.slice(0, 4))
  const month = Number(value.slice(5, 7))
  const day = Number(value.slice(8, 10))
  return new Date(Date.UTC(year, month - 1, day)).toISOString().slice(0, 10) === value
}

const parseDate = (value: string, dateOnly = false): Date | null => {
  if (!value || (dateOnly && !isValidDateOnly(value))) return null
  const date = new Date(dateOnly ? `${value}T00:00:00` : value)
  return Number.isNaN(date.getTime()) ? null : date
}

const nearestDeadline = computed(() => {
  const openProjects = filteredProjects.value
    .filter(item => item.project.progress < 100 && isValidDateOnly(item.project.deadline))
    .sort((a, b) => String(b.project.deadline).localeCompare(String(a.project.deadline))) //reverse chronological order
  if (openProjects.length === 0) return null

  const today = new Date()
  const todayKey = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, '0'),
    String(today.getDate()).padStart(2, '0')
  ].join('-')

  return openProjects.find(item => item.project.deadline >= todayKey) ??
    openProjects[openProjects.length - 1]
})

const recentReports = computed(() => recentUpdates.value
  .filter(update => filteredProjects.value.some(item => item.project.id === update.projectId))
  .slice(0, 5)
  .map(update => ({
    ...update,
    projectName: getProject(update.projectId)?.name ?? 'Proker tidak tersedia'
  })))

const formatDate = (value: string, dateOnly = false, includeTime = false) => {
  const date = parseDate(value, dateOnly)
  if (!date) return 'Tanggal tidak valid'

  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
    ...(includeTime ? { timeStyle: 'short' as const } : {})
  }).format(date)
}
</script>

<template>
  <section class="dashboard">
    <header class="page-heading">
      <div>
        <h1>Dashboard</h1>
        <p v-if="user" class="welcome">
          Selamat datang, {{ user.name }}<span v-if="user.subdivision"> · {{ user.subdivision }}</span>
        </p>
      </div>
      <div class="filters">
        <label v-if="user?.role === 'DPI'">
          Subdivisi
          <select v-model="selectedSubdivision">
            <option value="All">Semua subdivisi</option>
            <option v-for="subdivision in subdivisions" :key="subdivision" :value="subdivision">
              {{ subdivision }}
            </option>
          </select>
        </label>
        <label>
          Status
          <select v-model="selectedStatus">
            <option value="All">Semua status</option>
            <option v-for="status in statuses" :key="status" :value="status">
              {{ status }}
            </option>
          </select>
        </label>
      </div>
    </header>

    <div class="summary-grid">
      <StatCard label="Total proker" :value="filteredProjects.length" />
      <StatCard label="On Track" :value="statusCounts['On Track']" />
      <StatCard label="Berisiko" :value="statusCounts.Berisiko" />
      <StatCard label="Terlambat" :value="statusCounts.Terlambat" />
      <StatCard label="Selesai" :value="statusCounts.Selesai" />
      <StatCard label="Rata-rata progress" :value="`${averageProgress}%`" />
    </div>

    <section class="section">
      <div class="section-heading">
        <div>
          <h2>Proker Perlu Perhatian</h2>
        </div>
      </div>
      <div v-if="attentionProjects.length" class="attention-list">
        <article
          v-for="item in attentionProjects"
          :key="item.project.id"
          class="project-row attention-row"
        >
          <div class="project-name">
            <NuxtLink :to="`/projects/${item.project.id}`">{{ item.project.name }}</NuxtLink>
            <small>{{ item.project.subdivision }} · PIC {{ item.project.pic }}</small>
          </div>
          <div class="progress-info">
            <span>{{ item.project.progress }}% aktual / {{ item.timeline.targetProgress ?? '—' }}% target</span>
            <div class="progress-track">
              <span :style="{ width: `${item.project.progress}%` }"></span>
            </div>
            <small v-if="item.latestUpdate?.blockers">
              Kendala: {{ item.latestUpdate.blockers }}
            </small>
          </div>
          <div class="row-status">
            <ProjectStatusBadge :status="item.timeline.status" />
            <small>Deadline {{ formatDate(item.project.deadline, true) }}</small>
          </div>
        </article>
      </div>
      <p v-else class="empty-state">Tidak ada proker yang memerlukan perhatian pada filter ini.</p>
    </section>

    <section class="section">
      <div class="section-heading">
        <div>
          <h2>Semua Proker</h2>
        </div>
        <NuxtLink to="/projects">Buka daftar proker</NuxtLink>
      </div>
      <div v-if="filteredProjects.length" class="project-list">
        <article v-for="item in filteredProjects" :key="item.project.id" class="project-row">
          <div class="project-name">
            <NuxtLink :to="`/projects/${item.project.id}`">{{ item.project.name }}</NuxtLink>
            <small>{{ item.project.subdivision }} · PIC {{ item.project.pic }}</small>
          </div>
          <div class="progress-info">
            <span>{{ item.project.progress }}% aktual / {{ item.timeline.targetProgress ?? '—' }}% target</span>
            <div class="progress-track">
              <span :style="{ width: `${item.project.progress}%` }"></span>
            </div>
          </div>
          <div class="row-status">
            <ProjectStatusBadge :status="item.timeline.status" />
            <small>Deadline {{ formatDate(item.project.deadline, true) }}</small>
          </div>
        </article>
      </div>
      <p v-else class="empty-state">Tidak ada proker yang cocok dengan filter.</p>
    </section>

    <section v-if="user?.role === 'DPI'" class="section">
      <div class="section-heading">
        <div>
          <h2>Pembaruan Progress Terbaru</h2>
        </div>
        <NuxtLink to="/updates">Lihat semua laporan</NuxtLink>
      </div>
      <article v-for="report in recentReports" :key="report.id" class="report-card">
        <div class="report-heading">
          <NuxtLink :to="`/projects/${report.projectId}`">{{ report.projectName }}</NuxtLink>
          <span>{{ report.condition }} · {{ report.progress }}%</span>
        </div>
        <div class="report-meta">
          <span>{{ report.updatedBy }}</span>
          <time :datetime="report.updatedAt">{{ formatDate(report.updatedAt, false, true) }}</time>
        </div>
        <p v-if="report.blockers"><strong>Kendala:</strong> {{ report.blockers }}</p>
        <p v-if="report.notes"><strong>Catatan:</strong> {{ report.notes }}</p>
      </article>
      <p v-if="recentReports.length === 0" class="empty-state">Belum ada laporan progress.</p>
    </section>
  </section>
</template>

<style scoped>
.dashboard { display:grid; gap:1.25rem; }
.page-heading { display:flex; justify-content:space-between; align-items:end; gap:1rem; }
.page-heading h1 { margin:.15rem 0; }
.eyebrow { margin:0; color:#2563eb; font-size:.75rem; font-weight:800; letter-spacing:.08em; text-transform:uppercase; }
.welcome { margin:.25rem 0 0; color:#64748b; }
.filters { display:flex; gap:.75rem; }
.filters label { display:grid; gap:.3rem; color:#475569; font-size:.85rem; font-weight:700; }
.filters select { min-width:170px; height:40px; border:1px solid #d1d5db; border-radius:.5rem; background:white; padding:0 .7rem; font:inherit; }
.filter-note { margin:-.75rem 0 0; color:#64748b; font-size:.8rem; }
.summary-grid { display:grid; grid-template-columns:repeat(6, minmax(0, 1fr)); gap:.75rem; }
.deadline-panel { display:flex; justify-content:space-between; align-items:center; gap:1rem; padding:1.15rem 1.25rem; border:1px solid #bfdbfe; border-radius:.85rem; background:linear-gradient(110deg, #eff6ff, #fff); }
.deadline-panel p { margin:.3rem 0 0; color:#64748b; }
.deadline-title { display:inline-block; margin-top:.4rem; color:#1d4ed8; font-size:1.1rem; font-weight:800; text-decoration:none; }
.deadline-date { display:grid; justify-items:end; gap:.3rem; }
.deadline-date span { color:#64748b; font-size:.85rem; }
.section { display:grid; gap:.7rem; }
.section-heading { display:flex; justify-content:space-between; align-items:end; gap:1rem; }
.section-heading h2 { margin:0; font-size:1.15rem; }
.section-heading p { margin:.25rem 0 0; color:#64748b; font-size:.88rem; }
.section-heading a { color:#2563eb; font-weight:700; text-decoration:none; white-space:nowrap; }
.project-list, .attention-list { display:grid; gap:.6rem; }
.project-row { display:grid; grid-template-columns:minmax(180px, 1.1fr) minmax(180px, 1fr) auto; align-items:center; gap:1rem; padding:.9rem 1rem; border:1px solid #e5e7eb; border-radius:.75rem; background:white; }
.attention-row { border-left:4px solid #f59e0b; }
.project-name { display:grid; gap:.25rem; min-width:0; }
.project-name a { overflow:hidden; color:#1d4ed8; font-weight:800; text-overflow:ellipsis; text-decoration:none; white-space:nowrap; }
.project-name small, .row-status small { color:#64748b; font-size:.78rem; }
.progress-info { display:grid; gap:.3rem; color:#475569; font-size:.82rem; }
.progress-track { height:7px; overflow:hidden; border-radius:999px; background:#e2e8f0; }
.progress-track span { display:block; height:100%; border-radius:inherit; background:#2563eb; }
.progress-info small { overflow:hidden; color:#b45309; text-overflow:ellipsis; white-space:nowrap; }
.row-status { display:grid; justify-items:end; gap:.35rem; }
.empty-state { padding:1rem; border:1px dashed #cbd5e1; border-radius:.75rem; color:#64748b; text-align:center; }
.report-card { padding:1rem; border:1px solid #e5e7eb; border-radius:.75rem; background:white; }
.report-heading, .report-meta { display:flex; justify-content:space-between; gap:1rem; }
.report-heading a { color:#1d4ed8; font-weight:800; text-decoration:none; }
.report-heading span { color:#475569; font-weight:700; }
.report-meta { margin-top:.4rem; color:#64748b; font-size:.82rem; }
.report-card p { margin:.6rem 0 0; color:#475569; }

@media (max-width:1100px) {
  .summary-grid { grid-template-columns:repeat(3, minmax(0, 1fr)); }
}
@media (max-width:760px) {
  .page-heading { align-items:stretch; flex-direction:column; }
  .filters { display:grid; grid-template-columns:1fr 1fr; }
  .filters select { min-width:0; width:100%; }
  .project-row { grid-template-columns:1fr auto; }
  .progress-info { grid-column:1 / -1; grid-row:2; }
  .row-status { grid-column:2; grid-row:1; }
}
@media (max-width:520px) {
  .summary-grid { grid-template-columns:repeat(2, minmax(0, 1fr)); }
  .summary-grid > * { min-width:0; }
  .deadline-panel { align-items:flex-start; flex-direction:column; }
  .deadline-date { justify-items:start; }
  .section-heading { align-items:flex-start; flex-direction:column; }
  .report-heading, .report-meta { align-items:flex-start; flex-direction:column; gap:.3rem; }
}
</style>
