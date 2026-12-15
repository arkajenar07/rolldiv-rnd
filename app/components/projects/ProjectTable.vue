<script setup lang="ts">
import ProjectStatusBadge from './ProjectStatusBadge.vue'
import type { Project } from '~/types'
import { getProjectTimeline } from '~/utils/project-status'
defineProps<{ projects: Project[] }>()
const { updates } = useProgressUpdates()
const { user } = useAuth()
const canViewBudget = computed(() =>
  ['DPI', 'Bendahara'].includes(user.value?.role ?? '')
)

const latestUpdate = (projectId: string) =>
  updates.value
    .filter(update => update.projectId === projectId)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0]

const timeline = (project: Project) =>
  getProjectTimeline(project, latestUpdate(project.id))

const formatDate = (value: string) =>
  new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium' })
    .format(new Date(`${value}T00:00:00`))

const formatCurrency = (value: number) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0
  }).format(value)
</script>

<template>
  <div v-if="projects.length" class="project-cards">
    <article v-for="project in projects" :key="project.id" class="project-card">
      <div class="project-card-heading">
        <NuxtLink class="project-name" :to="`/projects/${project.id}`">
          {{ project.name }}
        </NuxtLink>
        <ProjectStatusBadge :status="timeline(project).status" />
      </div>

      <div class="project-meta">
        <span>{{ project.subdivision }}</span>
        <span>PIC {{ project.pic }}</span>
      </div>

      <div class="progress-summary">
        <span>Progress</span>
        <strong>{{ project.progress }}%</strong>
      </div>
      <div
        class="progress-track"
        role="progressbar"
        :aria-valuenow="project.progress"
        aria-valuemin="0"
        aria-valuemax="100"
        :aria-label="`Progress ${project.name}`"
      >
        <span :style="{ width: `${project.progress}%` }"></span>
      </div>
      <small class="target-progress">
        <template v-if="timeline(project).targetProgress !== null">
          Target saat ini {{ timeline(project).targetProgress }}%
        </template>
        <template v-else>Target timeline tidak valid</template>
      </small>

      <dl class="project-details">
        <div>
          <dt>Tanggal mulai</dt>
          <dd>{{ formatDate(project.startDate) }}</dd>
        </div>
        <div>
          <dt>Deadline</dt>
          <dd>{{ formatDate(project.deadline) }}</dd>
        </div>
        <div v-if="canViewBudget">
          <dt>Anggaran</dt>
          <dd>{{ formatCurrency(project.plannedBudget) }}</dd>
        </div>
      </dl>

      <NuxtLink class="detail-link" :to="`/projects/${project.id}`">
        Lihat detail proker
        <span aria-hidden="true">→</span>
      </NuxtLink>
    </article>
  </div>
  <p v-else class="mobile-empty">Tidak ada proker yang cocok.</p>
</template>

<style scoped>
.project-cards { display:grid; grid-template-columns:repeat(2, minmax(0, 1fr)); gap:1rem; }
.project-card {
  display:grid;
  gap:.75rem;
  min-width:0;
  padding:1rem;
  border:1px solid #e5e7eb;
  border-radius:.85rem;
  background:white;
  box-shadow:0 2px 8px rgba(15, 23, 42, .04);
}
.project-card-heading { display:flex; min-width:0; justify-content:space-between; align-items:flex-start; gap:.5rem; }
.project-name { min-width:0; overflow-wrap:anywhere; color:#1d4ed8; font-size:1rem; font-weight:800; line-height:1.35; text-decoration:none; }
.project-card-heading :deep(.badge) { flex:0 0 auto; }
.project-meta { display:flex; flex-wrap:wrap; gap:.4rem; }
.project-meta span { max-width:100%; overflow-wrap:anywhere; border-radius:999px; background:#f1f5f9; color:#475569; padding:.3rem .55rem; font-size:.75rem; font-weight:600; }
.progress-summary { display:flex; justify-content:space-between; color:#475569; font-size:.85rem; }
.progress-summary strong { color:#0f172a; }
.progress-track { height:7px; overflow:hidden; border-radius:999px; background:#e2e8f0; }
.progress-track span { display:block; height:100%; border-radius:inherit; background:#2563eb; }
.target-progress { margin-top:-.5rem; color:#64748b; }
.project-details { display:grid; grid-template-columns:repeat(2, minmax(0, 1fr)); gap:.65rem; margin:0; }
.project-details div { display:grid; min-width:0; gap:.15rem; }
.project-details dt { color:#64748b; font-size:.75rem; }
.project-details dd { min-width:0; margin:0; overflow-wrap:anywhere; color:#334155; font-size:.82rem; font-weight:700; }
.detail-link { display:flex; justify-content:space-between; align-items:center; border-top:1px solid #eef2f7; padding-top:.7rem; color:#2563eb; font-size:.85rem; font-weight:800; text-decoration:none; }
.mobile-empty { margin:0; padding:1rem; border:1px dashed #cbd5e1; border-radius:.75rem; color:#64748b; text-align:center; }
@media (max-width:700px) {
  .project-cards { grid-template-columns:1fr; }
}

</style>
