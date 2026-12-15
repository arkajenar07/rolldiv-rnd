<script setup lang="ts">
import type { DocumentType, ProjectDocument } from '~/types'

const props = defineProps<{
  projectId: string
  allowSubmit?: boolean
}>()

const { user } = useAuth()
const { getDocumentsForProject, submitDocument, getDocumentFile } = useDocuments()
const projectDocuments = computed(() => getDocumentsForProject(props.projectId))
const links = reactive<Record<DocumentType, string>>({ Proposal: '', LPJ: '' })
const files = reactive<Record<DocumentType, File | null>>({ Proposal: null, LPJ: null })
const errors = reactive<Record<DocumentType, string>>({ Proposal: '', LPJ: '' })
const busyType = ref<DocumentType | null>(null)
const message = ref('')
const downloadError = ref('')

const formatDate = (value?: string) =>
  value
    ? new Intl.DateTimeFormat('id-ID', {
        dateStyle: 'medium',
        timeStyle: 'short'
      }).format(new Date(value))
    : ''

const onFileChange = (type: DocumentType, event: Event) => {
  const input = event.target as HTMLInputElement
  files[type] = input.files?.[0] ?? null
  errors[type] = ''
}

const submit = async (type: DocumentType) => {
  errors[type] = ''
  message.value = ''

  if (!user.value) {
    errors[type] = 'Sesi login tidak ditemukan. Silakan login kembali.'
    return
  }

  if (!files[type] && !links[type].trim()) {
    errors[type] = 'Pilih file atau masukkan tautan dokumen.'
    return
  }

  const file = files[type]
  if (file && !/\.(pdf|doc|docx)$/i.test(file.name)) {
    errors[type] = 'Format file harus PDF, DOC, atau DOCX.'
    return
  }

  busyType.value = type
  try {
    await submitDocument({
      projectId: props.projectId,
      type,
      submittedBy: user.value.name,
      file: file ?? undefined,
      link: links[type] || undefined
    })
    links[type] = ''
    files[type] = null
    message.value = `${type} berhasil dikirim.`
  } catch (error) {
    errors[type] = error instanceof Error
      ? error.message
      : 'Dokumen gagal disimpan.'
  } finally {
    busyType.value = null
  }
}

const download = async (document: ProjectDocument) => {
  downloadError.value = ''
  try {
    const blob = await getDocumentFile(document)
    if (!blob || !document.fileName) {
      throw new Error('File dokumen tidak ditemukan di penyimpanan browser.')
    }

    const objectUrl = URL.createObjectURL(blob)
    const anchor = window.document.createElement('a')
    anchor.href = objectUrl
    anchor.download = document.fileName
    anchor.click()
    URL.revokeObjectURL(objectUrl)
  } catch (error) {
    downloadError.value = error instanceof Error ? error.message : 'File gagal diunduh.'
  }
}
</script>

<template>
  <section class="documents">
    <div class="section-heading">
      <div>
        <h2>Dokumen Wajib</h2>
        <p>Proposal dan LPJ untuk proker ini.</p>
      </div>
    </div>

    <p v-if="message" class="message" role="status">{{ message }}</p>
    <p v-if="downloadError" class="error" role="alert">{{ downloadError }}</p>

    <article v-for="document in projectDocuments" :key="document.id" class="document-card">
      <div class="document-heading">
        <div>
          <h3>{{ document.type }}</h3>
          <span class="status" :class="document.status.toLowerCase()">
            {{ document.status }}
          </span>
        </div>
        <div v-if="document.status === 'Submitted'" class="submission-meta">
          <small v-if="document.submittedBy">Dikirim oleh {{ document.submittedBy }}</small>
          <time v-if="document.submittedAt" :datetime="document.submittedAt">
            {{ formatDate(document.submittedAt) }}
          </time>
        </div>
      </div>

      <div v-if="document.status === 'Submitted'" class="document-source">
        <button
          v-if="document.fileId"
          type="button"
          class="document-link"
          @click="download(document)"
        >
          Unduh {{ document.fileName }}
        </button>
        <a
          v-if="document.link"
          :href="document.link"
          target="_blank"
          rel="noopener noreferrer"
        >
          Buka tautan dokumen
        </a>
      </div>

      <form v-if="allowSubmit" class="submission-form" @submit.prevent="submit(document.type)">
        <label>
          Upload file <small>(PDF, DOC, DOCX; maksimal 20 MB)</small>
          <input
            type="file"
            accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            @change="onFileChange(document.type, $event)"
          >
        </label>
        <label>
          Atau masukkan link dokumen
          <input
            v-model="links[document.type]"
            type="url"
            placeholder="https://..."
            @input="errors[document.type] = ''"
          >
        </label>
        <p v-if="errors[document.type]" class="error" role="alert">
          {{ errors[document.type] }}
        </p>
        <button type="submit" :disabled="busyType === document.type">
          {{ busyType === document.type ? 'Menyimpan...' : 'Submit ' + document.type }}
        </button>
      </form>
    </article>
  </section>
</template>

<style scoped>
.documents { display:grid; gap:.75rem; margin-top:1.5rem; }
.section-heading h2 { margin:0; }
.section-heading p { margin:.25rem 0 0; color:#64748b; }
.message { margin:0; border-radius:.5rem; background:#f0fdf4; color:#15803d; padding:.7rem .85rem; }
.document-card { display:grid; gap:.85rem; padding:1rem; border:1px solid #e5e7eb; border-radius:.75rem; background:white; }
.document-heading { display:flex; justify-content:space-between; align-items:start; gap:1rem; }
.document-heading h3 { display:inline-block; margin:0 .55rem 0 0; }
.status { display:inline-block; border-radius:999px; padding:.2rem .55rem; font-size:.75rem; font-weight:800; }
.status.pending { background:#f1f5f9; color:#64748b; }
.status.submitted { background:#dcfce7; color:#15803d; }
.submission-meta { display:grid; gap:.2rem; text-align:right; color:#64748b; font-size:.8rem; }
.document-source { display:flex; min-width:0; flex-wrap:wrap; gap:.8rem; overflow-wrap:anywhere; }
.document-source a, .document-link { color:#2563eb; font-weight:700; }
.document-link { padding:0; border:0; background:transparent; font:inherit; cursor:pointer; }
.submission-form { display:grid; grid-template-columns:1fr 1fr; gap:.75rem; border-top:1px solid #eef2f7; padding-top:.85rem; }
.submission-form label { display:grid; gap:.35rem; font-weight:600; }
.submission-form label small { color:#64748b; font-weight:400; }
.submission-form input { width:100%; min-width:0; border:1px solid #d1d5db; border-radius:.5rem; padding:.6rem; font:inherit; }
.submission-form button { min-height:44px; justify-self:start; border:0; border-radius:.5rem; background:#2563eb; color:white; padding:.6rem .85rem; font-weight:700; cursor:pointer; }
.submission-form button:disabled { opacity:.6; cursor:wait; }
.error { grid-column:1 / -1; margin:0; color:#b91c1c; }
@media (max-width:700px) { .submission-form { grid-template-columns:1fr; } .document-heading { flex-direction:column; } .submission-meta { text-align:left; } }
</style>
