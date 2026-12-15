<script setup lang="ts">
import type { TimelineStatus } from '~/types'
defineProps<{ status: TimelineStatus }>()
</script>

<template>
  <span class="badge" :class="status.toLowerCase().replaceAll(' ', '-')">{{ status }}</span>
</template>

<style scoped>
.badge { display:inline-block; border-radius:999px; padding:.25rem .55rem; font-size:.8rem; font-weight:700; background:#e5e7eb; color:#374151; }
.on-track { background:#dcfce7; color:#15803d; }
.berisiko { background:#fef3c7; color:#b45309; }
.terlambat { background:#fee2e2; color:#b91c1c; }
.selesai { background:#dbeafe; color:#1d4ed8; }
</style>
