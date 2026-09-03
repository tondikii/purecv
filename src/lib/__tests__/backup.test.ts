import { describe, it, expect, beforeEach } from 'vitest'

import { db } from '../db'
import { createBackupBlob, getBackupFilename, importBackupFromText } from '../backup'
import type { ResumeData } from '../../types/resume'

const sample: ResumeData = {
  personalInfo: {
    name: 'Alex',
    title: 'Engineer',
    email: 'alex@example.com',
    phone: '',
    location: '',
    website: '',
  },
  summary: 'Hello',
  experience: [],
  education: [],
  skills: [],
  languages: [],
  projects: [],
  meta: {
    templateId: 'ats-clean',
    updatedAt: new Date().toISOString(),
    showMadeWithProsume: false,
  },
}

describe('backup', () => {
  beforeEach(async () => {
    await db.resumes.clear()
  })

  it('createBackupBlob returns json blob', async () => {
    const blob = createBackupBlob(sample)
    expect(blob.type).toBe('application/json')
    const text = await blob.text()
    const parsed = JSON.parse(text)
    expect(parsed.personalInfo.name).toBe('Alex')
  })

  it('getBackupFilename is YYYY-MM-DD', () => {
    const name = getBackupFilename(new Date('2024-02-15T12:00:00Z'))
    expect(name).toBe('prosume-backup-2024-02-15.json')
  })

  it('import valid json saves and returns', async () => {
    const json = JSON.stringify(sample)
    const result = await importBackupFromText(json)
    expect(result.personalInfo.name).toBe('Alex')
    const loaded = await db.resumes.get('current')
    expect(loaded).toBeDefined()
  })

  it('import minimal json works', async () => {
    const minimal: ResumeData = {
      personalInfo: { name: '', title: '', email: '', phone: '', location: '', website: '' },
      summary: '',
      experience: [],
      education: [],
      skills: [],
      languages: [],
      projects: [],
      meta: {
        templateId: 'modern',
        updatedAt: new Date().toISOString(),
        showMadeWithProsume: false,
      },
    }
    const result = await importBackupFromText(JSON.stringify(minimal))
    expect(result.meta.templateId).toBe('modern')
  })

  it('import corrupted json throws human error and does not corrupt', async () => {
    // first save valid
    await importBackupFromText(JSON.stringify(sample))
    // now try corrupted - missing id in experience
    const bad = JSON.stringify({
      ...sample,
      experience: [{ role: 'No id', company: 'X', startDate: '', endDate: '', bullets: [] }],
    })
    await expect(importBackupFromText(bad)).rejects.toThrow(
      /That file doesn't look like a Prosume backup/,
    )
    // existing valid still there
    const loaded = await db.resumes.get('current')
    expect((loaded as unknown as ResumeData).personalInfo.name).toBe('Alex')
  })

  it('import invalid JSON throws human error', async () => {
    await expect(importBackupFromText('not json')).rejects.toThrow(/invalid JSON/)
  })

  it('import with level 6 fails', async () => {
    const bad = JSON.stringify({
      ...sample,
      skills: [{ id: 's1', name: 'SEO', category: '', level: 6 }],
    })
    await expect(importBackupFromText(bad)).rejects.toThrow(
      /That file doesn't look like a Prosume backup/,
    )
  })
})
