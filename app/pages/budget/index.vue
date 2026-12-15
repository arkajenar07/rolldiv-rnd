<script setup lang="ts">
definePageMeta({
  middleware: 'auth',
  roles: ['DPI', 'Bendahara']
})
</script>

<template>
  <section>
    <h1>Budget</h1>
  </section>
</template>
