export const getStoredValue = <T>(key: string, fallback: T): T => {
  if (!import.meta.client) return fallback

  const value = localStorage.getItem(key)
  return value ? JSON.parse(value) as T : fallback
}

export const setStoredValue = <T>(key: string, value: T): void => {
  if (import.meta.client) {
    localStorage.setItem(key, JSON.stringify(value))
  }
}
