<script setup lang="ts">
import ProjectStatusBadge from './ProjectStatusBadge.vue'
import type { Project } from '~/types'
import { getProjectTimeline } from '~/utils/project-status'
const props = defineProps<{ project: Project }>()
const { updates } = useProgressUpdates()

const latestUpdate = computed(() => updates.value
  .filter(update => update.projectId === props.project.id)
  .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0])
const timeline = computed(() => getProjectTimeline(props.project, latestUpdate.value))
</script>

<template>
  <article class="project-card">
    <h3>{{ project.name }}</h3>
    <ProjectStatusBadge :status="timeline.status" />
    <p>{{ project.progress }}% aktual / {{ timeline.targetProgress ?? '—' }}% target</p>
  </article>
</template>
