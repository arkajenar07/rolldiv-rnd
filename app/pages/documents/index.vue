<script setup lang="ts">
import ProjectDocuments from '~/components/projects/ProjectDocuments.vue'

definePageMeta({
  middleware: 'auth',
  roles: ['DPI', 'Manager/PIC']
})

const { visibleProjects } = useProjects()
const { user } = useAuth()
const { getDocumentsForProject } = useDocuments()

const documentSummary = computed(() => {
  const documents = visibleProjects.value.flatMap(project =>
    getDocumentsForProject(project.id)
  )
  return {
    submitted: documents.filter(document => document.status === 'Submitted').length,
    pending: documents.filter(document => document.status === 'Pending').length
  }
})
</script>

<template>
  <section>
    <div class="page-heading">
      <div>
        <h1>Tracking Dokumen</h1>
        <p v-if="user?.role === 'Manager/PIC'">
          Status dokumen proker subdivisi {{ user.subdivision }}.
          Buka detail proker untuk mengirim Proposal atau LPJ.
        </p>
        <p v-else>Pantau kelengkapan dokumen wajib seluruh proker.</p>
      </div>
      <div class="summary">
        <span><strong>{{ documentSummary.submitted }}</strong> Submitted</span>
        <span><strong>{{ documentSummary.pending }}</strong> Pending</span>
      </div>
    </div>

    <div v-if="visibleProjects.length" class="project-list">
      <article v-for="project in visibleProjects" :key="project.id" class="project-card">
        <div class="project-heading">
          <div>
            <NuxtLink :to="`/projects/${project.id}`">{{ project.name }}</NuxtLink>
            <small>{{ project.subdivision }} · PIC {{ project.pic }}</small>
          </div>
          <NuxtLink class="detail-link" :to="`/projects/${project.id}`">
            Detail proker
          </NuxtLink>
        </div>
        <ProjectDocuments :project-id="project.id" />
      </article>
    </div>
    <p v-else class="empty">
      Tidak ada proker yang dapat diakses.
    </p>
  </section>
</template>

<style scoped>
.page-heading { display:flex; justify-content:space-between; align-items:start; gap:1rem; }
.page-heading p { margin-top:-.5rem; color:#64748b; }
.summary { display:flex; gap:.5rem; }
.summary span { padding:.55rem .7rem; border:1px solid #e5e7eb; border-radius:.6rem; background:white; white-space:nowrap; }
.summary strong { color:#1d4ed8; }
.project-list { display:grid; gap:1rem; margin-top:1rem; }
.project-card { border:1px solid #e5e7eb; border-radius:.85rem; background:#fff; padding:1rem; }
.project-heading { display:flex; justify-content:space-between; align-items:center; gap:1rem; }
.project-heading a { color:#1d4ed8; font-weight:700; text-decoration:none; }
.project-heading small { display:block; margin-top:.25rem; color:#64748b; }
.project-heading .detail-link { font-size:.85rem; }
.project-card :deep(.documents) { margin-top:1rem; }
.empty { color:#64748b; padding:1rem; }
@media (max-width:700px) { .page-heading, .project-heading { flex-direction:column; align-items:stretch; } .summary { flex-wrap:wrap; } }
</style>
