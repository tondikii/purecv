import { describe, it, expect, beforeEach } from 'vitest'

import { db, saveResume, loadResume, clearResume } from '../db'

// fake-indexeddb is set up via src/test/setup.ts

const sample: Parameters<typeof saveResume>[0] = {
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

describe('db', () => {
  beforeEach(async () => {
    await db.resumes.clear()
  })

  it('save -> load round-trip', async () => {
    await saveResume(sample)
    const loaded = await loadResume()
    expect(loaded).toBeDefined()
    expect(loaded?.personalInfo.name).toBe('Alex')
    expect(loaded?.meta.templateId).toBe('ats-clean')
  })

  it('load returns undefined when empty', async () => {
    const loaded = await loadResume()
    expect(loaded).toBeUndefined()
  })

  it('clear removes data', async () => {
    await saveResume(sample)
    await clearResume()
    const loaded = await loadResume()
    expect(loaded).toBeUndefined()
  })

  it('overwrites on second save', async () => {
    await saveResume(sample)
    const updated = { ...sample, summary: 'Updated' }
    await saveResume(updated)
    const loaded = await loadResume()
    expect(loaded?.summary).toBe('Updated')
  })
})
