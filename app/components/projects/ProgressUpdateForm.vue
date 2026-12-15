<script setup lang="ts">
import type { ProjectCondition } from '~/types'

const props = defineProps<{
  projectName: string
  currentProgress: number
}>()
const emit = defineEmits<{
  submit: [value: {
    progress: number
    condition: ProjectCondition
    blockers: string
    notes: string
  }]
}>()

const progress = ref(props.currentProgress)
const condition = ref<ProjectCondition>('Aman')
const blockers = ref('')
const notes = ref('')

const submit = () => {
  emit('submit', {
    progress: Number(progress.value),
    condition: condition.value,
    blockers: blockers.value.trim(),
    notes: notes.value.trim()
  })
}
</script>

<template>
  <form class="update-form" @submit.prevent="submit">
    <h2>Update Progress</h2>
    <p class="project-name">{{ projectName }}</p>
    <label>
      Progress terbaru (%)
      <input v-model.number="progress" type="number" min="0" max="100" step="1" required>
    </label>
    <label>
      Kondisi proker
      <select v-model="condition" required>
        <option value="Aman">Aman</option>
        <option value="Perlu Perhatian">Perlu Perhatian</option>
        <option value="Terkendala">Terkendala</option>
        <option value="Selesai">Selesai</option>
      </select>
    </label>
    <label>
      Kendala <span>(opsional)</span>
      <textarea v-model="blockers" rows="3" placeholder="Jelaskan kendala yang dihadapi"></textarea>
    </label>
    <label>
      Catatan tambahan <span>(opsional)</span>
      <textarea v-model="notes" rows="3" placeholder="Catatan perkembangan proker"></textarea>
    </label>
    <button type="submit">Submit Update</button>
  </form>
</template>

<style scoped>
.update-form { display:grid; gap:.9rem; padding:1.25rem; border:1px solid #e5e7eb; border-radius:.75rem; background:white; }
h2 { margin:0; }
.project-name { margin:-.5rem 0 0; color:#64748b; }
label { display:grid; gap:.35rem; font-weight:600; }
label span { color:#64748b; font-weight:400; }
input, select, textarea { width:100%; border:1px solid #d1d5db; border-radius:.5rem; padding:.65rem; font:inherit; }
button { min-height:44px; justify-self:start; border:0; border-radius:.5rem; background:#2563eb; color:white; padding:.7rem 1rem; font-weight:700; cursor:pointer; }
</style>
