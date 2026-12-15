<script setup lang="ts">
import ProjectTable from '~/components/projects/ProjectTable.vue'
import type { TimelineStatus } from '~/types'
import { getProjectTimeline } from '~/utils/project-status'

definePageMeta({
  middleware: 'auth',
  roles: ['DPI', 'Manager/PIC', 'Bendahara']
})

const { visibleProjects } = useProjects()
const { user } = useAuth()
const { updates } = useProgressUpdates()

const search = ref('')
const subdivision = ref('All')
const status = ref('All')
const timelineStatuses: TimelineStatus[] = ['On Track', 'Berisiko', 'Terlambat', 'Selesai']

const latestUpdate = (projectId: string) =>
  updates.value
    .filter(update => update.projectId === projectId)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0]

const filteredProjects = computed(() => {
  return visibleProjects.value.filter(project => {
    const matchesName = project.name.toLowerCase().includes(search.value.toLowerCase())
    const matchesSubdivision = subdivision.value === 'All' ||
      project.subdivision === subdivision.value
    const projectStatus = getProjectTimeline(project, latestUpdate(project.id)).status
    const matchesStatus = status.value === 'All' || projectStatus === status.value
    return matchesName && matchesSubdivision && matchesStatus
  })
})
</script>

<template>
  <section>
    <div class="title-row">
      <div>
        <h1>Program Kerja</h1>
        <p v-if="user?.role === 'Manager/PIC'">
          Menampilkan proker subdivisi {{ user.subdivision }}.
        </p>
      </div>
      <NuxtLink v-if="user?.role === 'DPI'" class="create-button" to="/projects/create">
        Tambah proker
      </NuxtLink>
    </div>

    <div class="filters">
      <label>Cari nama<input v-model="search" type="search" placeholder="Cari proker..."></label>
      <label>Subdivisi
        <select v-model="subdivision">
          <option>All</option><option>HRD</option><option>Design</option>
          <option>Marketing</option><option>Technology</option><option>Public Relations</option>
        </select>
      </label>
      <label>Status
        <select v-model="status">
          <option value="All">Semua status</option>
          <option v-for="projectStatus in timelineStatuses" :key="projectStatus">
            {{ projectStatus }}
          </option>
        </select>
      </label>
    </div>

    <ProjectTable :projects="filteredProjects" />
  </section>
</template>

<style scoped>
.title-row { display:flex; justify-content:space-between; align-items:start; gap:1rem; }
.create-button { border-radius:.5rem; background:#2563eb; color:white; padding:.7rem 1rem; text-decoration:none; font-weight:700; }
.filters { display:grid; grid-template-columns:2fr 1fr 1fr; gap:.75rem; margin:1rem 0; }
.filters label { display:grid; gap:.35rem; font-weight:600; }
.filters input, .filters select { height:42px; border:1px solid #d1d5db; border-radius:.5rem; padding:0 .65rem; }
@media (max-width:700px) { .title-row { flex-direction:column; } .filters { grid-template-columns:1fr; } }
</style>
