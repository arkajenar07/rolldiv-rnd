import type { Project } from '~/types'

export const useProjects = () => {
  const projects = useState<Project[]>('projects', () => [
    {
      id: 'project-1',
      name: 'BNCC Learning Center',
      description: 'Program pembelajaran internal untuk meningkatkan kemampuan teknis anggota.',
      progress: 65,
      subdivision: 'Technology',
      pic: 'Manager Technology',
      startDate: '2026-01-10',
      deadline: '2026-06-30',
      plannedBudget: 25000000,
      archived: false
    },
    {
      id: 'project-2',
      name: 'Branding Campaign',
      description: 'Strategi dan kampanye branding organisasi BNCC.',
      progress: 20,
      subdivision: 'Marketing',
      pic: 'PIC Marketing',
      startDate: '2026-02-01',
      deadline: '2026-05-31',
      plannedBudget: 18000000,
      archived: false
    },
    {
      id: 'project-3',
      name: 'New Member Recruitment',
      description: 'Seleksi dan penerimaan anggota baru.',
      progress: 55,
      subdivision: 'HRD',
      pic: 'PIC HRD',
      startDate: '2026-01-15',
      deadline: '2026-04-15',
      plannedBudget: 12000000,
      archived: false
    },
    {
      id: 'project-4',
      name: 'BNCC Visual Identity',
      description: 'Perbaruan identitas visual dan guideline desain BNCC.',
      progress: 100,
      subdivision: 'Design',
      pic: 'PIC Design',
      startDate: '2025-10-01',
      deadline: '2025-12-20',
      plannedBudget: 15000000,
      archived: false
    }
  ])
  const { user } = useAuth()

  if (import.meta.client) {
    const storedProjects = localStorage.getItem('bncc-projects')
    if (storedProjects) {
      try {
        projects.value = JSON.parse(storedProjects) as Project[]
      } catch {
        // Keep default projects if stored data is invalid.
      }
    }

    watch(projects, () => {
      localStorage.setItem('bncc-projects', JSON.stringify(projects.value))
    }, { deep: true })
  }

  const visibleProjects = computed(() => {
    if (user.value?.role === 'Manager/PIC') {
      return projects.value.filter(project =>
        project.subdivision === user.value?.subdivision && !project.archived
      )
    }
    return projects.value.filter(project => !project.archived)
  })

  const addProject = (project: Omit<Project, 'id' | 'archived'>) => {
    projects.value.push({ ...project, id: crypto.randomUUID(), archived: false })
  }

  const updateProject = (id: string, updates: Partial<Omit<Project, 'id'>>) => {
    projects.value = projects.value.map(project =>
      project.id === id ? { ...project, ...updates } : project
    )
  }

  const getProject = (id: string) =>
    projects.value.find(project => project.id === id)

  const archiveProject = (id: string) => {
    updateProject(id, { archived: true })
  }

  return { projects, visibleProjects, addProject, updateProject, getProject, archiveProject }
}
