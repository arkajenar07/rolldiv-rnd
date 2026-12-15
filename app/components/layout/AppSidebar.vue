<template>
  <aside class="sidebar" :class="{ 'mobile-open': mobileOpen }">
    <NuxtLink class="brand" to="/dashboard" aria-label="BNCC Monitoring" @click="emit('close')">
      <strong>APLIKASINYA DPI</strong>
    </NuxtLink>

    <nav class="navigation" aria-label="Navigasi utama">
      <NuxtLink to="/dashboard" class="nav-item" aria-label="Dashboard" title="Dashboard" @click="emit('close')">
        <span class="nav-icon">⌂</span>
        <span>Dashboard</span>
      </NuxtLink>
      <NuxtLink v-if="canViewProjects" to="/projects" class="nav-item" aria-label="Program Kerja" title="Program Kerja" @click="emit('close')">
        <span class="nav-icon">▦</span>
        <span>Program Kerja</span>
      </NuxtLink>
      <NuxtLink v-if="canViewUpdates" to="/updates" class="nav-item" aria-label="Progress" title="Progress" @click="emit('close')">
        <span class="nav-icon">↻</span>
        <span>Progress</span>
      </NuxtLink>
      <NuxtLink v-if="canViewBudget" to="/budget" class="nav-item" aria-label="Anggaran" title="Anggaran" @click="emit('close')">
        <span class="nav-icon">Rp</span>
        <span>Anggaran</span>
      </NuxtLink>
      <!-- <NuxtLink v-if="canViewDocuments" to="/documents" class="nav-item" aria-label="Dokumen" title="Dokumen" @click="emit('close')">
        <span class="nav-icon">▤</span>
        <span>Dokumen</span>
      </NuxtLink> -->
      <NuxtLink v-if="canManageUsers" to="/users" class="nav-item" aria-label="Pengguna" title="Pengguna" @click="emit('close')">
        <span class="nav-icon">♙</span>
        <span>Pengguna</span>
      </NuxtLink>
    </nav>

    <div v-if="user" class="sidebar-footer">
      <div class="user-card">
        <span class="avatar">{{ initials }}</span>
        <div class="user-info">
          <strong>{{ user.name }}</strong>
          <small>{{ user.role }}</small>
        </div>
      </div>
      <button type="button" class="logout-button" aria-label="Keluar" title="Keluar" @click="signOut">
        <span class="logout-icon">↪</span>
        <span>Keluar</span>
      </button>
    </div>
  </aside>
</template>

<script setup lang="ts">
defineProps<{ mobileOpen: boolean }>()
const emit = defineEmits<{ close: [] }>()

const { user, logout } = useAuth()

const signOut = () => {
  emit('close')
  logout()
}

const initials = computed(() =>
  user.value?.name
    .split(/\s+/)
    .map(word => word[0])
    .join('')
    .slice(0, 2)
    .toUpperCase() ?? 'BN'
)

const canViewProjects = computed(() =>
  ['DPI', 'Manager/PIC', 'Bendahara'].includes(user.value?.role ?? '')
)
const canViewUpdates = computed(() =>
  ['DPI', 'Manager/PIC'].includes(user.value?.role ?? '')
)
const canViewBudget = computed(() =>
  ['DPI', 'Bendahara'].includes(user.value?.role ?? '')
)
const canViewDocuments = computed(() =>
  ['DPI', 'Manager/PIC'].includes(user.value?.role ?? '')
)
const canManageUsers = computed(() => user.value?.role === 'DPI')
</script>

<style scoped>
.sidebar {
  position: fixed;
  inset: 0 auto 0 0;
  z-index: 20;
  width: 248px;
  display: flex;
  flex-direction: column;
  padding: 1.25rem 1rem;
  min-height: 100vh;
  border-right: 1px solid #e5e7eb;
  background: white;
}
.brand {
  display: flex;
  align-items: center;
  gap: .75rem;
  color: #0f172a;
  text-decoration: none;
  padding: .25rem .5rem .75rem;
}
.brand-mark {
  width: 42px;
  height: 42px;
  display: grid;
  place-items: center;
  border-radius: 12px;
  background: #2563eb;
  color: white;
  font-weight: 800;
  letter-spacing: -.03em;
  box-shadow: 0 8px 18px rgba(37, 99, 235, .22);
}
.brand > span:last-child { display: grid; line-height: 1.05; }
.brand strong { font-size: 1rem; }
.brand small { color: #64748b; margin-top: .25rem; }
.navigation { display: grid; gap: .25rem; margin-top: 1.25rem; }
.nav-label {
  margin: 0 .75rem .35rem;
  color: #94a3b8;
  font-size: .72rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: .08em;
}
.nav-item {
  height: 44px;
  display: flex;
  align-items: center;
  gap: .75rem;
  border-radius: 10px;
  color: #64748b;
  text-decoration: none;
  padding: 0 .75rem;
  font-size: .92rem;
  font-weight: 600;
}
.nav-item:hover { background: #f8fafc; color: #334155; }
.nav-item.router-link-active {
  background: #eff6ff;
  color: #2563eb;
  font-weight: 800;
}
.nav-icon {
  width: 28px;
  height: 28px;
  display: grid;
  place-items: center;
  border-radius: 8px;
  background: #f1f5f9;
  color: #64748b;
  font-size: .78rem;
  font-weight: 800;
}
.nav-item.router-link-active .nav-icon { background: white; color: #2563eb; }
.sidebar-footer {
  margin-top: auto;
  display: grid;
  gap: .65rem;
  border-top: 1px solid #eef2f7;
  padding-top: 1rem;
}
.user-card { display: flex; align-items: center; gap: .65rem; padding: .25rem .5rem; }
.avatar {
  width: 38px;
  height: 38px;
  display: grid;
  place-items: center;
  flex: 0 0 auto;
  border-radius: 50%;
  background: #dbeafe;
  color: #1d4ed8;
  font-size: .78rem;
  font-weight: 800;
}
.user-info { display: grid; min-width: 0; }
.user-info strong { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: .82rem; }
.user-info small { color: #64748b; margin-top: .15rem; }
.logout-button {
  height: 42px;
  display: flex;
  align-items: center;
  gap: .65rem;
  border: 1px solid #fee2e2;
  border-radius: 10px;
  background: #fff7f7;
  color: #dc2626;
  padding: 0 .75rem;
  font-weight: 700;
  cursor: pointer;
}
.logout-button:hover { background: #fee2e2; }
.logout-icon { width: 28px; text-align: center; font-size: 1rem; }
@media (max-width: 780px) {
  .sidebar {
    transform: translateX(-100%);
    transition: transform .2s ease;
    box-shadow: 0 0 24px rgba(15, 23, 42, .12);
  }

  .sidebar.mobile-open { transform: translateX(0); }
}

@media (prefers-reduced-motion: reduce) {
  .sidebar { transition: none; }
}
</style>
