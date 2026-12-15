<script setup lang="ts">
import ProjectForm from '~/components/projects/ProjectForm.vue'
import ProjectDocuments from '~/components/projects/ProjectDocuments.vue'
import ProjectStatusBadge from '~/components/projects/ProjectStatusBadge.vue'
import { getProjectTimeline } from '~/utils/project-status'

definePageMeta({
  middleware: 'auth',
  roles: ['DPI', 'Manager/PIC', 'Bendahara']
})
const route = useRoute()
const { user } = useAuth()
const { getProject, updateProject, archiveProject } = useProjects()
const { updatesForProject } = useProgressUpdates()
const project = computed(() => getProject(String(route.params.id)))
const projectUpdates = updatesForProject(String(route.params.id))
const timeline = computed(() => project.value
  ? getProjectTimeline(project.value, projectUpdates.value[0])
  : null)
const isEditing = ref(false)

if (project.value?.archived) {
  await navigateTo('/projects')
}

if (user.value?.role === 'Manager/PIC' &&
    project.value?.subdivision !== user.value.subdivision) {
  await navigateTo('/projects')
}

const saveProject = (payload: Parameters<typeof updateProject>[1]) => {
  if (!project.value) return
  updateProject(project.value.id, payload)
  isEditing.value = false
}

const archive = () => {
  if (!project.value) return
  if (confirm(`Arsipkan proker ${project.value.name}?`)) {
    archiveProject(project.value.id)
    navigateTo('/projects')
  }
}

const formatCurrency = (value: number) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0
  }).format(value)

const formatDate = (value: string) =>
  value ? new Intl.DateTimeFormat('id-ID', { dateStyle: 'long' }).format(new Date(`${value}T00:00:00`)) : '-'

const formatUpdateDate = (value: string) =>
  new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short'
  }).format(new Date(value))

const remainingTime = computed(() => {
  const deadline = new Date(`${project.value?.deadline}T00:00:00`)
  if (!project.value || Number.isNaN(deadline.getTime())) return 'Tanggal tidak valid'
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const days = Math.ceil((deadline.getTime() - today.getTime()) / 86400000)
  if (timeline.value?.status === 'Selesai') return 'Selesai'
  if (days < 0) return `Terlambat ${Math.abs(days)} hari`
  if (days === 0) return 'Deadline hari ini'
  return `${days} hari lagi`
})
</script>

<template>
  <section v-if="project">
    <div class="title-row">
      <div>
        <p class="breadcrumb">Program Kerja / {{ project.subdivision }}</p>
        <h1>{{ project.name }}</h1>
      </div>
      <div v-if="user?.role === 'DPI'" class="actions">
        <button type="button" @click="isEditing = !isEditing">
          {{ isEditing ? 'Batal edit' : 'Ubah proker' }}
        </button>
        <button type="button" class="archive" @click="archive">Arsipkan</button>
      </div>
    </div>

    <ProjectForm v-if="isEditing" :project="project" @submit="saveProject" />

    <div v-else class="detail-grid">
      <article class="card description">
        <h2>Deskripsi</h2>
        <p>{{ project.description }}</p>
      </article>
      <article class="card">
        <h2>Status Timeline</h2>
        <ProjectStatusBadge v-if="timeline" :status="timeline.status" />
        <div class="progress timeline-track">
          <span class="actual-progress" :style="{ width: `${project.progress}%` }"></span>
          <span
            v-if="timeline?.targetProgress !== null && timeline?.targetProgress !== undefined"
            class="target-marker"
            :style="{ left: `${timeline.targetProgress}%` }"
          ></span>
        </div>
        <strong>{{ project.progress }}% aktual</strong>
        <p v-if="timeline?.targetProgress !== null" class="target-label">
          Target hari ini: {{ timeline.targetProgress }}%
        </p>
        <p v-else class="target-label">Target timeline tidak dapat dihitung dari tanggal proker.</p>
        <p v-if="timeline?.isBehind" class="timeline-warning">
          Progress aktual tertinggal dari target timeline.
        </p>
        <p v-else-if="timeline?.hasReportedRisk" class="timeline-warning">
          Ada kendala atau kondisi yang perlu perhatian pada laporan terakhir.
        </p>
      </article>
      <article class="card">
        <h2>Informasi Pelaksanaan</h2>
        <dl>
          <div><dt>Subdivisi</dt><dd>{{ project.subdivision }}</dd></div>
          <div><dt>PIC</dt><dd>{{ project.pic }}</dd></div>
          <div><dt>Tanggal mulai</dt><dd>{{ formatDate(project.startDate) }}</dd></div>
          <div><dt>Deadline</dt><dd>{{ formatDate(project.deadline) }}</dd></div>
          <div><dt>Sisa waktu</dt><dd>{{ remainingTime }}</dd></div>
          <div v-if="['DPI', 'Bendahara'].includes(user?.role ?? '')">
            <dt>Anggaran rencana</dt><dd>{{ formatCurrency(project.plannedBudget) }}</dd>
          </div>
        </dl>
      </article>
    </div>

    <section v-if="!isEditing" class="history">
      <h2>Riwayat Progress</h2>
      <article v-for="update in projectUpdates" :key="update.id" class="history-card">
        <div class="history-heading">
          <strong>{{ update.progress }}% · {{ update.condition }}</strong>
          <time :datetime="update.updatedAt">{{ formatUpdateDate(update.updatedAt) }}</time>
        </div>
        <small>Diperbarui oleh {{ update.updatedBy }}</small>
        <p v-if="update.blockers"><strong>Kendala:</strong> {{ update.blockers }}</p>
        <p v-if="update.notes"><strong>Catatan:</strong> {{ update.notes }}</p>
      </article>
      <p v-if="projectUpdates.length === 0" class="empty-history">
        Belum ada pembaruan progress untuk proker ini.
      </p>
    </section>

    <ProjectDocuments
      v-if="user?.role !== 'Bendahara'"
      :project-id="project.id"
      :allow-submit="user?.role === 'Manager/PIC'"
    />
  </section>
  <section v-else>
    <h1>Proker tidak ditemukan</h1>
  </section>
</template>

<style scoped>
.title-row { display:flex; justify-content:space-between; gap:1rem; align-items:start; }
.breadcrumb { color:#64748b; margin-bottom:.25rem; }
.actions { display:flex; flex-wrap:wrap; gap:.5rem; }
.actions button { border:0; border-radius:.5rem; background:#2563eb; color:white; padding:.65rem .85rem; cursor:pointer; }
.actions .archive { background:#fee2e2; color:#b91c1c; }
.detail-grid { display:grid; grid-template-columns:1fr 280px; gap:1rem; margin-top:1rem; }
.card { border:1px solid #e5e7eb; border-radius:.75rem; background:white; padding:1.25rem; }
.description { grid-row:span 2; }
.progress { height:8px; border-radius:999px; background:#e5e7eb; margin:.75rem 0 .35rem; overflow:hidden; }
.progress span { display:block; height:100%; background:#2563eb; }
.timeline-track { position:relative; }
.timeline-track .actual-progress { position:absolute; inset:0 auto 0 0; }
.timeline-track .target-marker { position:absolute; top:-3px; width:2px; height:14px; background:#0f172a; transform:translateX(-1px); }
.target-label { margin:.4rem 0 0; color:#64748b; font-size:.85rem; }
.timeline-warning { margin:.5rem 0 0; color:#b45309; font-size:.85rem; }
dl { display:grid; gap:.75rem; }
dl div { display:grid; grid-template-columns:150px minmax(0, 1fr); gap:.5rem; }
dt { color:#64748b; } dd { margin:0; font-weight:600; }
.history { margin-top:1.5rem; }
.history-card { margin-bottom:.65rem; padding:1rem; border:1px solid #e5e7eb; border-radius:.75rem; background:white; }
.history-heading { display:flex; justify-content:space-between; gap:1rem; }
.history-heading time, .history-card small { color:#64748b; }
.history-card small { display:block; margin-top:.35rem; }
.history-card p { margin:.6rem 0 0; }
.empty-history { color:#64748b; }
@media (max-width:700px) {
  .title-row { flex-direction:column; }
  .detail-grid { grid-template-columns:1fr; }
  .card { padding:1rem; }
  dl div { grid-template-columns:minmax(0, 130px) minmax(0, 1fr); }
  dd { overflow-wrap:anywhere; }
  .history-heading { align-items:flex-start; flex-direction:column; gap:.3rem; }
}
</style>
