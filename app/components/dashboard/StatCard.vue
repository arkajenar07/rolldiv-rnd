<script setup lang="ts">
defineProps<{ label: string; value: string | number }>()
</script>

<template>
  <article class="stat-card">
    <span>{{ label }}</span>
    <strong>{{ value }}</strong>
  </article>
</template>

<style scoped>
.stat-card {
  display: grid;
  gap: .5rem;
  padding: 1.25rem;
  border: 1px solid #e5e7eb;
  border-radius: .75rem;
  background: white;
}
</style>
