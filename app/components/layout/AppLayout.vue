<script setup lang="ts">
import AppSidebar from './AppSidebar.vue'
import AppHeader from './AppHeader.vue'

const mobileSidebarOpen = ref(false)

const toggleMobileSidebar = () => {
  mobileSidebarOpen.value = !mobileSidebarOpen.value
}

const closeMobileSidebar = () => {
  mobileSidebarOpen.value = false
}
</script>

<template>
  <div class="app-layout">
    <AppSidebar :mobile-open="mobileSidebarOpen" @close="closeMobileSidebar" />
    <button
      v-if="mobileSidebarOpen"
      type="button"
      class="sidebar-backdrop"
      aria-label="Tutup menu"
      @click="closeMobileSidebar"
    />
    <main class="main">
      <AppHeader
        :mobile-menu-open="mobileSidebarOpen"
        @toggle-mobile-menu="toggleMobileSidebar"
      />
      <div class="content">
        <slot />
      </div>
    </main>
  </div>
</template>

<style scoped>
.app-layout {
  min-height: 100vh;
}

.main {
  margin-left: 248px;
  min-width: 0;
}

.content {
  padding: 1.5rem;
}

@media (max-width: 780px) {
  .main { margin-left: 0; }
}

.sidebar-backdrop {
  position: fixed;
  inset: 0;
  z-index: 19;
  border: 0;
  background: rgba(15, 23, 42, .42);
  cursor: pointer;
}
</style>
