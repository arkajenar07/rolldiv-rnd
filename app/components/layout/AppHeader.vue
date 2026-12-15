<template>
  <header class="header">
    <div class="header-title">
      <span v-if="user?.subdivision" class="subdivision">{{ user.subdivision }}</span>
      <strong>{{ pageTitle }}</strong>
    </div>
  </header>
</template>

<script setup lang="ts">
const { user } = useAuth()
const route = useRoute()

const pageTitle = computed(() => {
  if (route.path.startsWith('/projects')) return 'Program Kerja'
  if (route.path.startsWith('/updates')) return 'Progress'
  if (route.path.startsWith('/budget')) return 'Anggaran'
  if (route.path.startsWith('/documents')) return 'Dokumen'
  if (route.path.startsWith('/users')) return 'Pengguna'
  return 'Dashboard'
})
</script>

<style scoped>
.header {
  height: 64px;
  display: flex;
  align-items: center;
  padding: 0 1.5rem;
  border-bottom: 1px solid #e5e7eb;
  background: white;
}
.header-title { display: flex; align-items: center; gap: .65rem; }
.subdivision {
  border-radius: 999px;
  background: #eff6ff;
  color: #2563eb;
  padding: .35rem .65rem;
  font-size: .78rem;
  font-weight: 800;
}
</style>
