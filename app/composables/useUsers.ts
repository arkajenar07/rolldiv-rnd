import type { User } from '~/types'

export const useUsers = () => {
  const users = useState<User[]>('users', () => [
    {
      id: 'demo-dpi',
      name: 'Admin DPI',
      username: 'dpi',
      email: 'dpi@bncc.co',
      password: 'dpi123',
      role: 'DPI',
      active: true
    },
    {
      id: 'demo-manager',
      name: 'Manager Technology',
      username: 'manager',
      email: 'manager@bncc.co',
      password: 'manager123',
      role: 'Manager/PIC',
      subdivision: 'Technology',
      active: true
    },
    {
      id: 'demo-treasurer',
      name: 'Bendahara',
      username: 'bendahara',
      email: 'bendahara@bncc.co',
      password: 'bendahara123',
      role: 'Bendahara',
      active: true
    }
  ])

  if (import.meta.client) {
    const storedUsers = localStorage.getItem('bncc-users')
    if (storedUsers) {
      try {
        users.value = JSON.parse(storedUsers) as User[]
      } catch {
        // Keep the default demo accounts if stored data is invalid.
      }
    }

    watch(users, () => {
      localStorage.setItem('bncc-users', JSON.stringify(users.value))
    }, { deep: true })
  }

  const addUser = (user: Omit<User, 'id'>) => {
    users.value.push({ ...user, id: crypto.randomUUID() })
  }

  const updateUser = (id: string, updates: Partial<Omit<User, 'id'>>) => {
    users.value = users.value.map(user =>
      user.id === id ? { ...user, ...updates } : user
    )
  }

  const deleteUser = (id: string) => {
    users.value = users.value.filter(user => user.id !== id)
  }

  return { users, addUser, updateUser, deleteUser }
}
