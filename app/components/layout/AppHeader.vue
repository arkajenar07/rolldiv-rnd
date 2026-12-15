<template>
  <header class="header">
    <button
      type="button"
      class="menu-toggle"
      :aria-label="mobileMenuOpen ? 'Tutup menu' : 'Buka menu'"
      :aria-expanded="mobileMenuOpen"
      @click="emit('toggleMobileMenu')"
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 6h16M4 12h16M4 18h16" />
      </svg>
    </button>
    <div class="header-title">
      <span v-if="user?.subdivision" class="subdivision">{{ user.subdivision }}</span>
      <strong>{{ pageTitle }}</strong>
    </div>
  </header>
</template>

<script setup lang="ts">
defineProps<{ mobileMenuOpen: boolean }>()
const emit = defineEmits<{ toggleMobileMenu: [] }>()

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
.menu-toggle {
  display: none;
  width: 44px;
  height: 44px;
  flex: 0 0 auto;
  place-items: center;
  border: 1px solid #e5e7eb;
  border-radius: .6rem;
  background: white;
  color: #334155;
  cursor: pointer;
}
.menu-toggle svg { width:22px; height:22px; fill:none; stroke:currentColor; stroke-width:2; stroke-linecap:round; }
.header-title { display: flex; min-width:0; align-items: center; gap: .65rem; }
.subdivision {
  border-radius: 999px;
  background: #eff6ff;
  color: #2563eb;
  padding: .35rem .65rem;
  font-size: .78rem;
  font-weight: 800;
}
@media (max-width: 780px) {
  .header { gap:.75rem; }
  .menu-toggle { display:grid; }
}
@media (max-width: 640px) {
  .header { height:56px; padding:0 1.5rem; }
}
@media (max-width: 380px) {
  .header { padding:0 1.5rem; }
  .subdivision { padding:.3rem .5rem; font-size:.7rem; }
  .header-title { gap:.4rem; }
}
</style>
