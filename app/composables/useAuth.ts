import type { User } from '~/types'

const STORAGE_KEY = 'bncc-auth-session'

export const useAuth = () => {
  const user = useState<User | null>('auth-user', () => null)
  const { users } = useUsers()

  const restoreSession = () => {
    if (!import.meta.client) return

    const storedId = localStorage.getItem(STORAGE_KEY)
    if (!storedId) return

    user.value = users.value.find(account =>
      account.id === storedId && account.active
    ) ?? null
  }

  const login = (identifier: string, password: string): boolean => {
    const normalized = identifier.trim().toLowerCase()
    const account = users.value.find(candidate =>
      candidate.active &&
      (candidate.username.toLowerCase() === normalized ||
        candidate.email.toLowerCase() === normalized) &&
      candidate.password === password
    )

    if (!account) return false

    user.value = account
    if (import.meta.client) {
      localStorage.setItem(STORAGE_KEY, account.id)
    }
    return true
  }

  const logout = () => {
    user.value = null
    if (import.meta.client) {
      localStorage.removeItem(STORAGE_KEY)
    }
    navigateTo('/login')
  }

  return { user, restoreSession, login, logout }
}
