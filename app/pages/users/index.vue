<script setup lang="ts">
import type { Subdivision, User, UserRole } from '~/types'

definePageMeta({
  middleware: 'auth',
  roles: ['DPI']
})

const { users, addUser, updateUser, deleteUser } = useUsers()
const isEditing = ref(false)
const editingId = ref<string | null>(null)
const form = reactive({
  name: '',
  username: '',
  email: '',
  password: '',
  role: 'Manager/PIC' as UserRole,
  subdivision: 'Technology' as Subdivision,
  active: true
})

const resetForm = () => {
  isEditing.value = false
  editingId.value = null
  Object.assign(form, {
    name: '',
    username: '',
    email: '',
    password: '',
    role: 'Manager/PIC',
    subdivision: 'Technology',
    active: true
  })
}

const saveUser = () => {
  const payload = {
    name: form.name.trim(),
    username: form.username.trim(),
    email: form.email.trim(),
    password: form.password,
    role: form.role,
    subdivision: form.role === 'Manager/PIC' ? form.subdivision : undefined,
    active: form.active
  }

  if (!payload.name || !payload.username || !payload.email || !payload.password) return

  if (isEditing.value && editingId.value) {
    updateUser(editingId.value, payload)
  } else {
    addUser(payload)
  }
  resetForm()
}

const editUser = (user: User) => {
  isEditing.value = true
  editingId.value = user.id
  Object.assign(form, {
    name: user.name,
    username: user.username,
    email: user.email,
    password: user.password,
    role: user.role,
    subdivision: user.subdivision ?? 'Technology',
    active: user.active
  })
}
</script>

<template>
  <section>
    <h1>Manajemen Pengguna</h1>

    <div class="grid">
      <form class="form-card" @submit.prevent="saveUser">
        <h2>{{ isEditing ? 'Edit akun' : 'Tambah akun' }}</h2>
        <label>Nama<input v-model="form.name" required></label>
        <label>Username<input v-model="form.username" required></label>
        <label>Email<input v-model="form.email" type="email" required></label>
        <label>Password<input v-model="form.password" type="password" required></label>
        <label>
          Role
          <select v-model="form.role">
            <option>DPI</option>
            <option>Manager/PIC</option>
            <option>Bendahara</option>
          </select>
        </label>
        <label v-if="form.role === 'Manager/PIC'">
          Subdivisi
          <select v-model="form.subdivision">
            <option>HRD</option>
            <option>Design</option>
            <option>Marketing</option>
            <option>Technology</option>
            <option>Public Relations</option>
          </select>
        </label>
        <label class="checkbox">
          <input v-model="form.active" type="checkbox">
          Akun aktif
        </label>
        <div class="actions">
          <button type="submit">{{ isEditing ? 'Simpan perubahan' : 'Tambah pengguna' }}</button>
          <button v-if="isEditing" type="button" class="secondary" @click="resetForm">Batal</button>
        </div>
      </form>

      <div class="users-card-list">
        <h2>Daftar akun</h2>
        <div v-if="users.length" class="users-list">
          <article v-for="user in users" :key="user.id" class="user-card">
            <header class="user-card-heading">
              <div>
                <strong>{{ user.name }}</strong>
                <small>{{ user.subdivision ?? user.role }}</small>
              </div>
              <span class="account-status" :class="{ inactive: !user.active }">
                {{ user.active ? 'Aktif' : 'Nonaktif' }}
              </span>
            </header>
            <dl class="user-details">
              <div>
                <dt>Username</dt>
                <dd>{{ user.username }}</dd>
              </div>
              <div>
                <dt>Role</dt>
                <dd>{{ user.role }}</dd>
              </div>
            </dl>
            <div class="user-actions">
              <button type="button" @click="editUser(user)">Edit</button>
              <button type="button" class="danger" @click="deleteUser(user.id)">Hapus</button>
            </div>
          </article>
        </div>
        <p v-else class="empty-users">Belum ada akun pengguna.</p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.grid { display: grid; grid-template-columns: 320px 1fr; gap: 1rem; align-items:start; }
.form-card, .users-card-list { min-width:0; border: 1px solid #e5e7eb; border-radius: .75rem; background: white; padding: 1.25rem; }
.form-card { display: grid; gap: .75rem; }
.form-card label { display: grid; gap: .35rem; font-weight: 600; }
input, select { height: 40px; border: 1px solid #d1d5db; border-radius: .5rem; padding: 0 .65rem; }
.checkbox { grid-template-columns: 18px 1fr; align-items: center; }
.checkbox input { height: auto; }
.actions { display: flex; gap: .5rem; }
button { border: 0; border-radius: .5rem; background: #2563eb; color: white; padding: .55rem .75rem; cursor:pointer; }
.secondary { background: #64748b; }
.danger { background: #fee2e2; color: #b91c1c; }
.users-list { display:grid; gap:.7rem; }
.user-card { display:grid; min-width:0; gap:.75rem; padding:.9rem; border:1px solid #e5e7eb; border-radius:.7rem; background:#fff; }
.user-card-heading { display:flex; min-width:0; justify-content:space-between; align-items:flex-start; gap:.75rem; }
.user-card-heading > div { display:grid; min-width:0; gap:.2rem; }
.user-card-heading strong { overflow-wrap:anywhere; }
.user-card-heading small { color:#64748b; }
.account-status { flex:0 0 auto; border-radius:999px; background:#dcfce7; color:#15803d; padding:.25rem .55rem; font-size:.75rem; font-weight:800; }
.account-status.inactive { background:#fee2e2; color:#b91c1c; }
.user-details { display:grid; grid-template-columns:repeat(2, minmax(0, 1fr)); gap:.65rem; margin:0; }
.user-details div { min-width:0; }
.user-details dt { color:#64748b; font-size:.75rem; }
.user-details dd { margin:.15rem 0 0; overflow-wrap:anywhere; font-size:.85rem; font-weight:600; }
.user-actions { display:flex; flex-wrap:wrap; gap:.4rem; border-top:1px solid #eef2f7; padding-top:.7rem; }
.empty-users { margin:0; color:#64748b; }
@media (max-width: 900px) { .grid { grid-template-columns: 1fr; } }
@media (max-width: 520px) {
  .form-card, .users-card-list { padding:.9rem; }
  .actions { flex-wrap:wrap; }
}
</style>
