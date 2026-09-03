import Dexie, { type Table } from 'dexie'

import { safeParseResumeData } from './schema'
import type { ResumeData } from '../types/resume'

type StoredResume = ResumeData & { id: string }

class ProsumeDb extends Dexie {
  resumes!: Table<StoredResume, string>

  constructor() {
    super('prosume')
    this.version(1).stores({
      resumes: 'id',
    })
  }
}

export const db = new ProsumeDb()

const CURRENT_ID = 'current'

export async function saveResume(data: ResumeData): Promise<void> {
  const stored: StoredResume = { ...data, id: CURRENT_ID }
  await db.resumes.put(stored)
}

export async function loadResume(): Promise<ResumeData | undefined> {
  const stored = await db.resumes.get(CURRENT_ID)
  if (!stored) return undefined
  const { id: _unusedId, ...data } = stored as StoredResume & { id: string }
  const parsed = safeParseResumeData(data)
  if (!parsed.success) {
    console.warn('Corrupted resume data in IndexedDB, returning raw', parsed.error)
    return data as ResumeData
  }
  return parsed.data
}

export async function clearResume(): Promise<void> {
  await db.resumes.delete(CURRENT_ID)
}
