import type { ProgressUpdate, Project, TimelineStatus } from '~/types'

export interface ProjectTimeline {
  status: TimelineStatus
  targetProgress: number | null
  isBehind: boolean
  hasReportedRisk: boolean
}

const parseDate = (value: string): number => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return Number.NaN
  const timestamp = Date.parse(`${value}T00:00:00Z`)
  if (Number.isNaN(timestamp)) return timestamp
  return new Date(timestamp).toISOString().slice(0, 10) === value
    ? timestamp
    : Number.NaN
}

export const getProjectTimeline = (
  project: Pick<Project, 'startDate' | 'deadline' | 'progress'>,
  latestUpdate?: Pick<ProgressUpdate, 'condition' | 'blockers'>,
  today = new Date()
): ProjectTimeline => {
  const start = parseDate(project.startDate)
  const deadline = parseDate(project.deadline)
  const currentDay = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate())
  const validTimeline = Number.isFinite(start) &&
    Number.isFinite(deadline) &&
    deadline > start

  const targetProgress = validTimeline
    ? Math.round(Math.max(0, Math.min(1, (currentDay - start) / (deadline - start))) * 100)
    : null
  const isBehind = targetProgress !== null && project.progress < targetProgress
  const hasReportedRisk = Boolean(
    latestUpdate &&
    (latestUpdate.condition === 'Perlu Perhatian' ||
      latestUpdate.condition === 'Terkendala' ||
    (latestUpdate.condition === 'Selesai' && project.progress < 100) ||
      latestUpdate.blockers.trim())
  )

  let status: TimelineStatus
  if (project.progress >= 100) {
    status = 'Selesai'
  } else if (validTimeline && currentDay > deadline) {
    status = 'Terlambat'
  } else if (!validTimeline || isBehind || hasReportedRisk) {
    status = 'Berisiko'
  } else {
    status = 'On Track'
  }

  return { status, targetProgress, isBehind, hasReportedRisk }
}
