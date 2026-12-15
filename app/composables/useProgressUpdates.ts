import type { ProgressUpdate, ProjectCondition } from '~/types'

export interface ProgressUpdateInput {
  projectId: string
  progress: number
  condition: ProjectCondition
  blockers: string
  notes: string
  updatedBy: string
}

const STORAGE_KEY = 'bncc-progress-updates'

export const useProgressUpdates = () => {
  const updates = useState<ProgressUpdate[]>('progress-updates', () => [])

  if (import.meta.client) {
    const storedUpdates = localStorage.getItem(STORAGE_KEY)
    if (storedUpdates) {
      try {
        updates.value = JSON.parse(storedUpdates) as ProgressUpdate[]
      } catch {
        // Keep the empty update list if stored data is invalid.
      }
    }

    watch(updates, () => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updates.value))
    }, { deep: true })
  }

  const addUpdate = (input: ProgressUpdateInput) => {
    if (!Number.isInteger(input.progress) || input.progress < 0 || input.progress > 100) {
      throw new RangeError('Progress must be a whole number between 0 and 100.')
    }

    const update: ProgressUpdate = {
      ...input,
      id: crypto.randomUUID(),
      updatedAt: new Date().toISOString()
    }

    updates.value = [update, ...updates.value]
    return update
  }

  const updatesForProject = (projectId: string) =>
    computed(() => updates.value
      .filter(update => update.projectId === projectId)
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)))

  const recentUpdates = computed(() =>
    [...updates.value].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
  )

  return { updates, addUpdate, updatesForProject, recentUpdates }
}
