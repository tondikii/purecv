import { saveResume } from './db'
import { parseResumeData } from './schema'
import type { ResumeData } from '../types/resume'

export function createBackupBlob(data: ResumeData): Blob {
  return new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
}

export function getBackupFilename(date = new Date()): string {
  const iso = date.toISOString().slice(0, 10)
  return `prosume-backup-${iso}.json`
}

export function triggerBackupDownload(data: ResumeData): void {
  const blob = createBackupBlob(data)
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = getBackupFilename()
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export async function importBackupFromText(text: string): Promise<ResumeData> {
  let parsed: unknown
  try {
    parsed = JSON.parse(text)
  } catch {
    throw new Error("That file doesn't look like a Prosume backup — invalid JSON.")
  }
  try {
    const validated = parseResumeData(parsed)
    await saveResume(validated)
    return validated
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e)
    throw new Error(`That file doesn't look like a Prosume backup — ${msg}`, { cause: e })
  }
}

export async function importBackupFromFile(file: File): Promise<ResumeData> {
  const text = await file.text()
  return importBackupFromText(text)
}
