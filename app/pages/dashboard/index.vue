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
const { users } = useUsers()
const { recentUpdates } = useProgressUpdates()
const timelineStatuses: TimelineStatus[] = ['On Track', 'Berisiko', 'Terlambat', 'Selesai']

const statusCounts = computed(() => {
  const counts: Record<TimelineStatus, number> = {
    'On Track': 0,
    Berisiko: 0,
    Terlambat: 0,
    Selesai: 0
  }

  for (const project of visibleProjects.value) {
    const latestUpdate = recentUpdates.value.find(update => update.projectId === project.id)
    const { status } = getProjectTimeline(project, latestUpdate)
    counts[status] += 1
  }

  return counts
})

const projectMonitoring = computed(() => visibleProjects.value.map(project => ({
  project,
  timeline: getProjectTimeline(
    project,
    recentUpdates.value.find(update => update.projectId === project.id)
  )
})))

const recentReports = computed(() => recentUpdates.value
  .filter(update => visibleProjects.value.some(project => project.id === update.projectId))
  .slice(0, 5)
  .map(update => ({
    ...update,
    projectName: getProject(update.projectId)?.name ?? 'Proker tidak tersedia'
  })))

const formatDate = (value: string) =>
  new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short'
  }).format(new Date(value))

const canViewBudget = computed(() =>
  ['DPI', 'Bendahara'].includes(user.value?.role ?? '')
)
const canManageUsers = computed(() => user.value?.role === 'DPI')
</script>

<template>
  <section>
    <h1>Dashboard</h1>
    <p v-if="user">
      Selamat datang, {{ user.name }}. Akses Anda: <strong>{{ user.role }}</strong>
      <span v-if="user.subdivision"> — {{ user.subdivision }}</span>
    </p>
    <div class="stats">
      <StatCard label="Proker dapat diakses" :value="visibleProjects.length" />
      <StatCard v-if="canViewBudget" label="Budget" value="Rp 0" />
      <StatCard v-if="canManageUsers" label="Pengguna" :value="users.length" />
    </div>

    <div class="monitoring-stats">
      <StatCard
        v-for="projectStatus in timelineStatuses"
        :key="projectStatus"
        :label="projectStatus"
        :value="statusCounts[projectStatus]"
      />
    </div>

    <section class="project-monitoring">
      <h2>Monitoring Proker</h2>
      <article v-for="item in projectMonitoring" :key="item.project.id" class="monitoring-card">
        <div class="monitoring-project">
          <NuxtLink :to="`/projects/${item.project.id}`">{{ item.project.name }}</NuxtLink>
          <small>{{ item.project.subdivision }} · Deadline {{ item.project.deadline }}</small>
        </div>
        <div class="monitoring-progress">
          <span>{{ item.project.progress }}% aktual / {{ item.timeline.targetProgress ?? '—' }}% target</span>
          <div class="progress-track">
            <span :style="{ width: `${item.project.progress}%` }"></span>
          </div>
        </div>
        <ProjectStatusBadge :status="item.timeline.status" />
      </article>
      <p v-if="projectMonitoring.length === 0" class="empty-reports">
        Belum ada proker aktif.
      </p>
    </section>

    <section v-if="user?.role === 'DPI'" class="reports">
      <div class="reports-heading">
        <div>
          <h2>Pembaruan Progress Terbaru</h2>
          <p>Laporan terbaru dari seluruh subdivisi.</p>
        </div>
        <NuxtLink to="/updates">Lihat semua</NuxtLink>
      </div>

      <article v-for="report in recentReports" :key="report.id" class="report-card">
        <div class="report-main">
          <NuxtLink :to="`/projects/${report.projectId}`">{{ report.projectName }}</NuxtLink>
          <span>{{ report.condition }} · {{ report.progress }}%</span>
        </div>
        <div class="report-meta">
          <span>{{ report.updatedBy }}</span>
          <time :datetime="report.updatedAt">{{ formatDate(report.updatedAt) }}</time>
        </div>
        <p v-if="report.blockers"><strong>Kendala:</strong> {{ report.blockers }}</p>
        <p v-if="report.notes"><strong>Catatan:</strong> {{ report.notes }}</p>
      </article>
      <p v-if="recentReports.length === 0" class="empty-reports">
        Belum ada laporan progress.
      </p>
    </section>
  </section>
</template>

<style scoped>
.stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 1rem;
}
.monitoring-stats { display:grid; grid-template-columns:repeat(auto-fit, minmax(150px, 1fr)); gap:.75rem; margin-top:1rem; }
.project-monitoring { margin-top:2rem; }
.project-monitoring h2 { margin-bottom:.75rem; }
.monitoring-card { display:grid; grid-template-columns:minmax(180px, 1fr) minmax(180px, 1fr) auto; align-items:center; gap:1rem; margin-bottom:.65rem; padding:1rem; border:1px solid #e5e7eb; border-radius:.75rem; background:white; }
.monitoring-project { display:grid; gap:.3rem; }
.monitoring-project a { color:#1d4ed8; font-weight:700; text-decoration:none; }
.monitoring-project small, .monitoring-progress { color:#64748b; font-size:.85rem; }
.progress-track { height:7px; overflow:hidden; margin-top:.4rem; border-radius:999px; background:#e2e8f0; }
.progress-track span { display:block; height:100%; border-radius:inherit; background:#2563eb; }
.reports { margin-top:2rem; }
.reports-heading { display:flex; justify-content:space-between; align-items:center; gap:1rem; margin-bottom:.75rem; }
.reports-heading h2 { margin:0; }
.reports-heading p { margin:.25rem 0 0; color:#64748b; }
.reports-heading a { color:#2563eb; font-weight:700; text-decoration:none; }
.report-card { margin-bottom:.65rem; padding:1rem; border:1px solid #e5e7eb; border-radius:.75rem; background:white; }
.report-main, .report-meta { display:flex; justify-content:space-between; gap:1rem; }
.report-main a { color:#1d4ed8; font-weight:700; text-decoration:none; }
.report-main span { color:#334155; font-weight:700; }
.report-meta { margin-top:.4rem; color:#64748b; font-size:.85rem; }
.report-card p { margin:.65rem 0 0; color:#475569; }
.empty-reports { padding:1rem; border:1px dashed #cbd5e1; border-radius:.75rem; color:#64748b; }
@media (max-width:600px) { .report-main, .report-meta { flex-direction:column; gap:.3rem; } }
@media (max-width:700px) { .monitoring-card { grid-template-columns:1fr; gap:.65rem; } }
</style>
