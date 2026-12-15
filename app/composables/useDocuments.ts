import type { DocumentType, ProjectDocument } from '~/types'

interface StoredDocumentFile {
  id: string
  blob: Blob
}

interface SubmitDocumentInput {
  projectId: string
  type: DocumentType
  submittedBy: string
  file?: File
  link?: string
}

const METADATA_KEY = 'bncc-project-documents'
const DATABASE_NAME = 'bncc-document-files'
const DATABASE_VERSION = 1
const FILE_STORE = 'files'
const REQUIRED_DOCUMENT_TYPES: DocumentType[] = ['Proposal', 'LPJ']

let databasePromise: Promise<IDBDatabase> | undefined

const openDatabase = (): Promise<IDBDatabase> => {
  if (!import.meta.client || !('indexedDB' in window)) {
    return Promise.reject(new Error('Penyimpanan file browser tidak tersedia.'))
  }

  if (!databasePromise) {
    databasePromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION)
      request.onupgradeneeded = () => {
        if (!request.result.objectStoreNames.contains(FILE_STORE)) {
          request.result.createObjectStore(FILE_STORE, { keyPath: 'id' })
        }
      }
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error ?? new Error('Database dokumen gagal dibuka.'))
      request.onblocked = () => reject(new Error('Database dokumen sedang diblokir tab lain.'))
    })
  }

  return databasePromise
}

const saveFile = async (id: string, file: File): Promise<void> => {
  const database = await openDatabase()

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(FILE_STORE, 'readwrite')
    transaction.objectStore(FILE_STORE).put({ id, blob: file } satisfies StoredDocumentFile)
    transaction.oncomplete = () => resolve()
    transaction.onerror = () => reject(transaction.error ?? new Error('File dokumen gagal disimpan.'))
    transaction.onabort = () => reject(transaction.error ?? new Error('Penyimpanan file dibatalkan.'))
  })
}

const removeFile = async (id: string): Promise<void> => {
  const database = await openDatabase()

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(FILE_STORE, 'readwrite')
    transaction.objectStore(FILE_STORE).delete(id)
    transaction.oncomplete = () => resolve()
    transaction.onerror = () => reject(transaction.error ?? new Error('File lama gagal dihapus.'))
    transaction.onabort = () => reject(transaction.error ?? new Error('Penghapusan file dibatalkan.'))
  })
}

const readFile = async (id: string): Promise<Blob | undefined> => {
  const database = await openDatabase()

  return new Promise((resolve, reject) => {
    const request = database.transaction(FILE_STORE, 'readonly')
      .objectStore(FILE_STORE)
      .get(id) as IDBRequest<StoredDocumentFile | undefined>
    request.onsuccess = () => resolve(request.result?.blob)
    request.onerror = () => reject(request.error ?? new Error('File dokumen gagal dibaca.'))
  })
}

export const useDocuments = () => {
  const documents = useState<ProjectDocument[]>('project-documents', () => [])
  const ready = useState('project-documents-ready', () => false)

  onMounted(() => {
    if (ready.value) return

    const stored = localStorage.getItem(METADATA_KEY)
    if (stored) {
      try {
        documents.value = JSON.parse(stored) as ProjectDocument[]
      } catch (error) {
        console.error('Metadata dokumen tersimpan tidak dapat dibaca.', error)
      }
    }

    ready.value = true
  })

  const getDocumentsForProject = (projectId: string): ProjectDocument[] =>
    REQUIRED_DOCUMENT_TYPES.map(type =>
      documents.value.find(document =>
        document.projectId === projectId && document.type === type
      ) ?? {
        id: `${projectId}:${type}`,
        projectId,
        type,
        status: 'Pending' as const
      }
    )

  const submitDocument = async (input: SubmitDocumentInput): Promise<ProjectDocument> => {
    const link = input.link?.trim()
    if (!input.file && !link) {
      throw new Error('Pilih file atau masukkan tautan dokumen.')
    }
    if (link) {
      const parsedLink = new URL(link)
      if (!['http:', 'https:'].includes(parsedLink.protocol)) {
        throw new Error('Tautan dokumen harus menggunakan HTTP atau HTTPS.')
      }
    }
    if (input.file && input.file.size > 20 * 1024 * 1024) {
      throw new Error('Ukuran maksimal file adalah 20 MB.')
    }

    const id = `${input.projectId}:${input.type}`
    const previousDocument = documents.value.find(document => document.id === id)
    if (input.file) {
      await saveFile(id, input.file)
    } else if (previousDocument?.fileId) {
      await removeFile(previousDocument.fileId)
    }

    const submitted: ProjectDocument = {
      id,
      projectId: input.projectId,
      type: input.type,
      status: 'Submitted',
      link: link || undefined,
      fileId: input.file ? id : undefined,
      fileName: input.file?.name,
      submittedAt: new Date().toISOString(),
      submittedBy: input.submittedBy
    }
    const nextDocuments = [
      ...documents.value.filter(document => document.id !== id),
      submitted
    ]

    localStorage.setItem(METADATA_KEY, JSON.stringify(nextDocuments))
    documents.value = nextDocuments
    return submitted
  }

  const getDocumentFile = (document: ProjectDocument): Promise<Blob | undefined> =>
    document.fileId ? readFile(document.fileId) : Promise.resolve(undefined)

  return { documents, getDocumentsForProject, submitDocument, getDocumentFile }
}
