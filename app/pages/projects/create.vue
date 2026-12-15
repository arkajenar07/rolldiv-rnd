<script setup lang="ts">
import ProjectForm from '~/components/projects/ProjectForm.vue'

definePageMeta({
  middleware: 'auth',
  roles: ['DPI']
})

const { addProject } = useProjects()

const createProject = (payload: Parameters<typeof addProject>[0]) => {
  addProject(payload)
  navigateTo('/projects')
}
</script>

<template>
  <section>
    <h1>Tambah Proker</h1>
    <ProjectForm @submit="createProject" />
  </section>
</template>
