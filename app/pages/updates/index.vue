<script setup lang="ts">
import ProgressUpdateForm from '~/components/projects/ProgressUpdateForm.vue'
import ProjectStatusBadge from '~/components/projects/ProjectStatusBadge.vue'
import type { Project } from '~/types'
import { getProjectTimeline } from '~/utils/project-status'

definePageMeta({
  middleware: 'auth',
  roles: ['DPI', 'Manager/PIC']
})

const { user } = useAuth()
const { visibleProjects, updateProject } = useProjects()
const { addUpdate, updates } = useProgressUpdates()
const selectedProjectId = ref('')
const successMessage = ref('')

const selectedProject = computed(() =>
  visibleProjects.value.find(project => project.id === selectedProjectId.value)
)

const latestUpdate = (projectId: string) =>
  updates.value
    .filter(update => update.projectId === projectId)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0]

const projectTimeline = (project: Project) =>
  getProjectTimeline(project, latestUpdate(project.id))

const formatDate = (value?: string) =>
  value
    ? new Intl.DateTimeFormat('id-ID', {
        dateStyle: 'medium',
        timeStyle: 'short'
      }).format(new Date(value))
    : 'Belum ada update'

const submitUpdate = (form: {
  progress: number
  condition: 'Aman' | 'Perlu Perhatian' | 'Terkendala' | 'Selesai'
  blockers: string
  notes: string
}) => {
  if (!selectedProject.value || !user.value) return

  const update = addUpdate({
    projectId: selectedProject.value.id,
    ...form,
    updatedBy: user.value.name
  })
  updateProject(selectedProject.value.id, { progress: update.progress })
  successMessage.value = `Update ${selectedProject.value.name} tersimpan.`
  selectedProjectId.value = ''
}
</script>

<template>
  <section>
    <div class="page-heading">
      <div>
        <h1>Progress & Laporan</h1>
        <p v-if="user?.role === 'Manager/PIC'">
          Pilih proker subdivisi {{ user.subdivision }} untuk mengirim update.
        </p>
        <p v-else>Laporan progress terbaru dari seluruh subdivisi.</p>
      </div>
    </div>

    <p v-if="successMessage" class="success" role="status">{{ successMessage }}</p>

    <div class="updates-layout">
      <div class="project-list">
        <article v-for="project in visibleProjects" :key="project.id" class="project-card">
          <div class="project-heading">
            <div>
              <NuxtLink :to="`/projects/${project.id}`">{{ project.name }}</NuxtLink>
              <small>{{ project.subdivision }} · PIC {{ project.pic }}</small>
            </div>
            <div class="project-status">
              <ProjectStatusBadge :status="projectTimeline(project).status" />
              <span class="progress-label">{{ project.progress }}%</span>
            </div>
          </div>
          <div class="progress-track">
            <span :style="{ width: `${project.progress}%` }"></span>
          </div>
          <small v-if="projectTimeline(project).targetProgress !== null" class="target-progress">
            Target saat ini {{ projectTimeline(project).targetProgress }}%
          </small>
          <div class="project-footer">
            <small>Update terakhir: {{ formatDate(latestUpdate(project.id)?.updatedAt) }}</small>
            <button
              v-if="user?.role === 'Manager/PIC'"
              type="button"
              @click="selectedProjectId = project.id; successMessage = ''"
            >
              Update progress
            </button>
          </div>
        </article>
        <p v-if="visibleProjects.length === 0" class="empty">
          Tidak ada proker aktif untuk ditampilkan.
        </p>
      </div>

      <ProgressUpdateForm
        v-if="selectedProject && user?.role === 'Manager/PIC'"
        :key="selectedProject.id"
        :project-name="selectedProject.name"
        :current-progress="selectedProject.progress"
        @submit="submitUpdate"
      />
      <aside v-else-if="user?.role === 'Manager/PIC'" class="form-placeholder">
        Pilih proker untuk mengisi laporan progress.
      </aside>
    </div>
  </section>
</template>

<style scoped>
.page-heading p { margin-top:-.5rem; color:#64748b; }
.success { border:1px solid #bbf7d0; border-radius:.5rem; background:#f0fdf4; color:#15803d; padding:.75rem 1rem; }
.updates-layout { display:grid; grid-template-columns:minmax(0, 1.3fr) minmax(320px, .7fr); gap:1rem; align-items:start; }
.project-list { display:grid; gap:.75rem; }
.project-card, .form-placeholder { border:1px solid #e5e7eb; border-radius:.75rem; background:white; padding:1rem; }
.project-heading, .project-footer { display:flex; justify-content:space-between; align-items:center; gap:1rem; }
.project-heading a { color:#1d4ed8; font-weight:700; text-decoration:none; }
.project-heading small { display:block; margin-top:.25rem; color:#64748b; }
.project-status { display:grid; justify-items:end; gap:.3rem; }
.progress-label { color:#334155; font-weight:800; }
.progress-track { height:8px; overflow:hidden; margin:.85rem 0; border-radius:999px; background:#e2e8f0; }
.progress-track span { display:block; height:100%; border-radius:inherit; background:#2563eb; }
.target-progress { color:#64748b; }
.project-footer small { color:#64748b; }
.project-footer button { border:0; border-radius:.5rem; background:#eff6ff; color:#1d4ed8; padding:.55rem .75rem; font-weight:700; cursor:pointer; }
.form-placeholder { color:#64748b; }
.empty { padding:1rem; color:#64748b; }
@media (max-width:900px) { .updates-layout { grid-template-columns:1fr; } }
</style>
