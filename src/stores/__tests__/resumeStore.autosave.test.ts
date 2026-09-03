import { describe, it, expect, beforeEach, vi } from 'vitest'

import { db } from '../../lib/db'
import { loadResume } from '../../lib/db'
import { hydrateResumeStore, useResumeStore } from '../resumeStore'

describe('resumeStore autosave (FR-02)', () => {
  beforeEach(async () => {
    await db.resumes.clear()
    useResumeStore.setState({
      data: {
        personalInfo: { name: '', title: '', email: '', phone: '', location: '', website: '' },
        summary: '',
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
      },
    })
    // wait for any pending debounce to flush
    await new Promise((r) => setTimeout(r, 350))
    await db.resumes.clear()
  })

  it('persists mutation after debounce', async () => {
    useResumeStore.getState().setPersonalInfo({ name: 'Persisted Name' })
    await new Promise((r) => setTimeout(r, 450))
    const loaded = await loadResume()
    expect(loaded?.personalInfo.name).toBe('Persisted Name')
  })

  it('hydrates on mount and restores after refresh simulation', async () => {
    useResumeStore.getState().setSummary('Hello summary')
    await new Promise((r) => setTimeout(r, 400))
    // simulate refresh: reset in-memory to blank, then hydrate from IndexedDB
    useResumeStore.setState({
      data: {
        personalInfo: { name: '', title: '', email: '', phone: '', location: '', website: '' },
        summary: '',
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
      },
    })
    expect(useResumeStore.getState().data.summary).toBe('')
    await hydrateResumeStore()
    expect(useResumeStore.getState().data.summary).toBe('Hello summary')
  })

  it('updates meta.updatedAt on mutation', async () => {
    const before = useResumeStore.getState().data.meta.updatedAt
    await new Promise((r) => setTimeout(r, 10))
    useResumeStore.getState().setSummary('New')
    const after = useResumeStore.getState().data.meta.updatedAt
    expect(after).not.toBe(before)
  })

  it('handles QuotaExceededError without crashing', async () => {
    const spy = vi.spyOn(console, 'warn').mockImplementation(() => {})
    // Force save to throw quota error by spying on db put
    const originalPut = db.resumes.put.bind(db.resumes)
    vi.spyOn(db.resumes, 'put').mockRejectedValueOnce(
      Object.assign(new Error('Quota exceeded'), { name: 'QuotaExceededError' }),
    )
    useResumeStore.getState().setPersonalInfo({ name: 'Quota Test' })
    await new Promise((r) => setTimeout(r, 400))
    // should not throw, and warn called
    expect(spy).toHaveBeenCalled()
    spy.mockRestore()
    db.resumes.put = originalPut as never
  })
})
