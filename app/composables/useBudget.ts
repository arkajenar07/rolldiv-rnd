import type { BudgetRecord, Project } from '~/types'

const STORAGE_KEY = 'bncc-project-budgets'

export const useBudget = () => {
  const records = useState<BudgetRecord[]>('project-budget-records', () => [])
  const ready = useState('project-budget-records-ready', () => false)

  onMounted(() => {
    if (ready.value) return

    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      try {
        records.value = JSON.parse(stored) as BudgetRecord[]
      } catch (error) {
        console.error('Data realisasi anggaran tersimpan tidak dapat dibaca.', error)
      }
    }

    ready.value = true
  })

  const getBudgetDetails = (project: Pick<Project, 'id' | 'plannedBudget'>) => {
    const record = records.value.find(item => item.projectId === project.id)
    const actualSpending = record?.actualSpending ?? 0
    const plannedBudget = project.plannedBudget

    return {
      plannedBudget,
      actualSpending,
      remainingBudget: plannedBudget - actualSpending,
      utilizationPercent: plannedBudget > 0
        ? (actualSpending / plannedBudget) * 100
        : actualSpending === 0 ? 0 : null,
      overBudget: actualSpending > plannedBudget,
      record
    }
  }

  const updateActualSpending = (
    projectId: string,
    actualSpending: number,
    updatedBy: string
  ): BudgetRecord => {
    if (!Number.isInteger(actualSpending) || actualSpending < 0) {
      throw new RangeError('Realisasi pengeluaran harus berupa bilangan bulat nol atau lebih.')
    }

    const record: BudgetRecord = {
      projectId,
      actualSpending,
      updatedAt: new Date().toISOString(),
      updatedBy
    }
    const nextRecords = [
      ...records.value.filter(item => item.projectId !== projectId),
      record
    ]

    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextRecords))
    records.value = nextRecords
    return record
  }

  return { records, getBudgetDetails, updateActualSpending }
}
