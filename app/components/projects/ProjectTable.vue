<script setup lang="ts">
import ProjectStatusBadge from './ProjectStatusBadge.vue'
import type { Project } from '~/types'
import { getProjectTimeline } from '~/utils/project-status'
defineProps<{ projects: Project[] }>()
const { updates } = useProgressUpdates()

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
  <div class="table-wrap">
    <table>
      <thead>
        <tr><th>Proker</th><th>Subdivisi</th><th>PIC</th><th>Status</th><th>Progress aktual / target</th><th>Timeline</th><th>Anggaran</th></tr>
      </thead>
      <tbody>
        <tr v-for="project in projects" :key="project.id">
          <td><NuxtLink :to="`/projects/${project.id}`">{{ project.name }}</NuxtLink></td>
          <td>{{ project.subdivision }}</td>
          <td>{{ project.pic }}</td>
          <td><ProjectStatusBadge :status="timeline(project).status" /></td>
          <td>
            {{ project.progress }}%
            <small v-if="timeline(project).targetProgress !== null">
              / {{ timeline(project).targetProgress }}% target
            </small>
            <small v-else>Target tidak valid</small>
          </td>
          <td>{{ formatDate(project.startDate) }} – {{ formatDate(project.deadline) }}</td>
          <td>{{ formatCurrency(project.plannedBudget) }}</td>
        </tr>
        <tr v-if="projects.length === 0"><td colspan="7" class="empty">Tidak ada proker yang cocok.</td></tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.table-wrap { overflow-x:auto; border:1px solid #e5e7eb; border-radius:.75rem; background:white; }
table { width:100%; border-collapse:collapse; }
th,td { padding:.8rem; border-bottom:1px solid #e5e7eb; text-align:left; white-space:nowrap; }
th { background:#f8fafc; color:#475569; }
a { color:#1d4ed8; font-weight:700; }
td small { display:block; margin-top:.2rem; color:#64748b; font-size:.75rem; }
.empty { text-align:center; color:#64748b; }
</style>
