<script setup lang="ts">
definePageMeta({ layout: 'auth' })
const { user, login, restoreSession } = useAuth()

onMounted(() => {
  restoreSession()
  if (user.value) navigateTo('/dashboard')
})
const identifier = ref('')
const password = ref('')
const errorMessage = ref('')

const submit = () => {
  errorMessage.value = ''
  if (!login(identifier.value, password.value)) {
    errorMessage.value = 'Email/username atau password salah.'
    return
  }
  navigateTo('/dashboard')
}
</script>

<template>
  <form class="login-card" @submit.prevent="submit">
    <div>
      <p class="eyebrow">BNCC Monitoring</p>
      <h1>Masuk ke akun Anda</h1>
    </div>

    <label>
      Email atau username
      <input v-model="identifier" autocomplete="username" placeholder="nama@bncc.co" required>
    </label>
    <label>
      Password
      <input v-model="password" type="password" autocomplete="current-password" required>
    </label>

    <p v-if="errorMessage" class="error">{{ errorMessage }}</p>
    <button type="submit">Masuk</button>

    <details>
      <summary>Akun demo</summary>
      <small>DPI: dpi / dpi123</small>
      <small>Manager: manager / manager123</small>
      <small>Bendahara: bendahara / bendahara123</small>
    </details>
  </form>
</template>

<style scoped>
.login-card {
  width: min(420px, calc(100vw - 2rem));
  display: grid;
  gap: 1rem;
  padding: 2rem;
  border: 1px solid #e5e7eb;
  border-radius: 1rem;
  background: white;
  box-shadow: 0 20px 50px rgba(15, 23, 42, .08);
}
.eyebrow { color: #2563eb; font-weight: 700; margin: 0; }
h1 { margin: .25rem 0 0; }
label { display: grid; gap: .4rem; font-weight: 600; }
input, button { height: 44px; border-radius: .5rem; }
input { border: 1px solid #d1d5db; padding: 0 .75rem; }
button { border: 0; background: #2563eb; color: white; font-weight: 700; cursor: pointer; }
.error { margin: 0; color: #dc2626; }
details { display: grid; gap: .25rem; color: #64748b; }
details small { display: block; }
@media (max-width:480px) {
  .login-card { padding:1.25rem; }
  h1 { font-size:1.5rem; }
}
</style>
