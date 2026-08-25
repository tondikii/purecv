import { create } from 'zustand'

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
  setData: (data) => set({ data }),
  reset: () => set({ data: initialData }),
}))
