import { create } from 'zustand'

export type TemplateId = 'ats-clean' | 'modern' | 'minimal'

// Minimal placeholder matching AGENTS.md:5 — expanded in T-08 to full ResumeData
export type ResumeData = {
  personalInfo: {
    name: string
    title: string
    email: string
    phone: string
    location: string
    website: string
  }
  summary: string
  experience: Array<{
    id: string
    role: string
    company: string
    startDate: string
    endDate: string
    bullets: string[]
  }>
  education: Array<{
    id: string
    degree: string
    institution: string
    startDate: string
    endDate: string
  }>
  skills: Array<{ id: string; name: string; level: number }>
  languages: Array<{ id: string; name: string; proficiency: string }>
  projects: Array<{ id: string; name: string; link: string; description: string }>
  meta: {
    templateId: TemplateId
    updatedAt: string
    showMadeWithPureCV: boolean
  }
}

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
