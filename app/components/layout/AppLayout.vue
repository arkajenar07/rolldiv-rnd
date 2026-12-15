<script setup lang="ts">
import AppSidebar from './AppSidebar.vue'
import AppHeader from './AppHeader.vue'
</script>

<template>
  <div class="app-layout">
    <AppSidebar />
    <main class="main">
      <AppHeader />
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
  .main { margin-left: 78px; }
}
</style>
