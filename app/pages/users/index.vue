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

      <div class="table-card">
        <h2>Daftar akun</h2>
        <table>
          <thead><tr><th>Nama</th><th>Username</th><th>Role</th><th>Status</th><th></th></tr></thead>
          <tbody>
            <tr v-for="user in users" :key="user.id">
              <td>
                <strong>{{ user.name }}</strong>
                <small v-if="user.subdivision">{{ user.subdivision }}</small>
              </td>
              <td>{{ user.username }}</td>
              <td>{{ user.role }}</td>
              <td>{{ user.active ? 'Aktif' : 'Nonaktif' }}</td>
              <td class="row-actions">
                <button type="button" @click="editUser(user)">Edit</button>
                <button type="button" class="danger" @click="deleteUser(user.id)">Hapus</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </section>
</template>

<style scoped>
.grid { display: grid; grid-template-columns: 320px 1fr; gap: 1rem; align-items:start; }
.form-card, .table-card { border: 1px solid #e5e7eb; border-radius: .75rem; background: white; padding: 1.25rem; }
.form-card { display: grid; gap: .75rem; }
.form-card label { display: grid; gap: .35rem; font-weight: 600; }
input, select { height: 40px; border: 1px solid #d1d5db; border-radius: .5rem; padding: 0 .65rem; }
.checkbox { grid-template-columns: 18px 1fr; align-items: center; }
.checkbox input { height: auto; }
.actions { display: flex; gap: .5rem; }
button { border: 0; border-radius: .5rem; background: #2563eb; color: white; padding: .55rem .75rem; cursor:pointer; }
.secondary { background: #64748b; }
.danger { background: #fee2e2; color: #b91c1c; }
table { width: 100%; border-collapse: collapse; }
th, td { text-align: left; border-bottom: 1px solid #e5e7eb; padding: .75rem .5rem; }
td small { display: block; color: #64748b; }
.row-actions { display: flex; gap: .35rem; }
@media (max-width: 900px) { .grid { grid-template-columns: 1fr; } }
</style>
