import { create } from 'zustand'

import { loadResume, saveResume } from '../lib/db'
import type { ResumeData } from '../types/resume'

export type { ResumeData, TemplateId } from '../types/resume'

type ResumeStore = {
  data: ResumeData
  setPersonalInfo: (patch: Partial<ResumeData['personalInfo']>) => void
  setSummary: (summary: string) => void
  setData: (data: ResumeData) => void
  reset: () => void
}

const initialData: ResumeData = {
  personalInfo: { name: '', title: '', email: '', phone: '', location: '', website: '' },
  summary: '',
  experience: [],
  education: [],
  skills: [],
  languages: [],
  projects: [],
  meta: { templateId: 'ats-clean', updatedAt: new Date().toISOString(), showMadeWithPureCV: false },
}

export const useResumeStore = create<ResumeStore>((set) => ({
  data: initialData,
  setPersonalInfo: (patch) =>
    set((s) => ({
      data: {
        ...s.data,
        personalInfo: { ...s.data.personalInfo, ...patch },
        meta: { ...s.data.meta, updatedAt: new Date().toISOString() },
      },
    })),
  setSummary: (summary) =>
    set((s) => ({
      data: { ...s.data, summary, meta: { ...s.data.meta, updatedAt: new Date().toISOString() } },
    })),
  setData: (data) =>
    set({
      data: { ...data, meta: { ...data.meta, updatedAt: new Date().toISOString() } },
    }),
  reset: () => set({ data: initialData }),
}))

// --- Autosave (FR-02): debounced ~300ms, UI not blocked ---
let saveTimeout: ReturnType<typeof setTimeout> | null = null
let isHydrating = false

export async function hydrateResumeStore(): Promise<void> {
  isHydrating = true
  try {
    const data = await loadResume()
    if (data) {
      useResumeStore.setState({ data })
    }
  } finally {
    isHydrating = false
  }
}

useResumeStore.subscribe((state) => {
  if (isHydrating) return
  if (saveTimeout) clearTimeout(saveTimeout)
  saveTimeout = setTimeout(() => {
    saveResume(state.data).catch((err: unknown) => {
      const name = (err as { name?: string })?.name
      if (
        name === 'QuotaExceededError' ||
        name === 'QuotaExceeded' ||
        name === 'NS_ERROR_DOM_QUOTA_REACHED'
      ) {
        console.warn('Storage quota exceeded, keeping in-memory only', err)
      } else {
        console.error('Autosave failed', err)
      }
    })
  }, 300)
})
