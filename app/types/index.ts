export type TimelineStatus = 'On Track' | 'Berisiko' | 'Terlambat' | 'Selesai'
export type UserRole = 'DPI' | 'Manager/PIC' | 'Bendahara'
export type Subdivision = 'HRD' | 'Design' | 'Marketing' | 'Technology' | 'Public Relations'
export type ProjectCondition = 'Aman' | 'Perlu Perhatian' | 'Terkendala' | 'Selesai'
export type DocumentType = 'Proposal' | 'LPJ'
export type DocumentStatus = 'Pending' | 'Submitted'

export interface Project {
  id: string
  name: string
  description: string
  progress: number
  subdivision: Subdivision
  pic: string
  startDate: string
  deadline: string
  plannedBudget: number
  archived: boolean
}

export interface ProgressUpdate {
  id: string
  projectId: string
  progress: number
  condition: ProjectCondition
  blockers: string
  notes: string
  updatedAt: string
  updatedBy: string
}

export interface ProjectDocument {
  id: string
  projectId: string
  type: DocumentType
  status: DocumentStatus
  link?: string
  fileId?: string
  fileName?: string
  submittedAt?: string
  submittedBy?: string
}

export interface BudgetRecord {
  projectId: string
  actualSpending: number
  updatedAt: string
  updatedBy: string
}

export interface User {
  id: string
  name: string
  username: string
  email: string
  password: string
  role: UserRole
  subdivision?: Subdivision
  active: boolean
}
