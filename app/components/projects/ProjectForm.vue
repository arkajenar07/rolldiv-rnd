<script setup lang="ts">
import type { Project, Subdivision } from '~/types'

const props = defineProps<{ project?: Project }>()
const emit = defineEmits<{ submit: [value: Omit<Project, 'id' | 'archived'>] }>()

const form = reactive({
  name: props.project?.name ?? '',
  description: props.project?.description ?? '',
  subdivision: (props.project?.subdivision ?? 'Technology') as Subdivision,
  pic: props.project?.pic ?? '',
  startDate: props.project?.startDate ?? '',
  deadline: props.project?.deadline ?? '',
  progress: props.project?.progress ?? 0,
  plannedBudget: props.project?.plannedBudget ?? 0
})
const dateError = ref('')

const submit = () => {
  if (form.startDate && form.deadline && form.deadline <= form.startDate) {
    dateError.value = 'Deadline harus setelah tanggal mulai.'
    return
  }

  dateError.value = ''
  emit('submit', {
    name: form.name,
    description: form.description,
    subdivision: form.subdivision,
    pic: form.pic,
    startDate: form.startDate,
    deadline: form.deadline,
    progress: Number(form.progress),
    plannedBudget: Number(form.plannedBudget)
  })
}
</script>

<template>
  <form class="project-form" @submit.prevent="submit">
    <div class="field full"><label>Nama proker</label><input v-model="form.name" required></div>
    <div class="field full"><label>Deskripsi</label><textarea v-model="form.description" rows="4" required></textarea></div>
    <div class="field"><label>Subdivisi</label>
      <select v-model="form.subdivision">
        <option>HRD</option><option>Design</option><option>Marketing</option>
        <option>Technology</option><option>Public Relations</option>
      </select>
    </div>
    <div class="field"><label>PIC / Penanggung jawab</label><input v-model="form.pic" required></div>
    <div class="field"><label>Tanggal mulai</label><input v-model="form.startDate" type="date" required></div>
    <div class="field"><label>Deadline</label><input v-model="form.deadline" type="date" required></div>
    <div class="field"><label>Progress (%)</label><input v-model.number="form.progress" type="number" min="0" max="100"></div>
    <div class="field full"><label>Anggaran yang direncanakan (Rp)</label><input v-model.number="form.plannedBudget" type="number" min="0"></div>
    <p v-if="dateError" class="date-error" role="alert">{{ dateError }}</p>
    <button class="submit" type="submit">Simpan proker</button>
  </form>
</template>

<style scoped>
.project-form { display:grid; grid-template-columns:1fr 1fr; gap:1rem; max-width:760px; }
.field { display:grid; gap:.35rem; }
.full { grid-column:1 / -1; }
label { font-weight:600; }
input, textarea, select { width:100%; border:1px solid #d1d5db; border-radius:.5rem; padding:.7rem; font:inherit; }
.submit { grid-column:1 / -1; width:max-content; max-width:100%; border:0; border-radius:.5rem; background:#2563eb; color:white; font-weight:700; padding:.7rem 1rem; }
.date-error { grid-column:1 / -1; margin:0; color:#b91c1c; }
@media (max-width:700px) { .project-form { grid-template-columns:1fr; } .full { grid-column:auto; } }
</style>
