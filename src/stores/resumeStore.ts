import { nanoid } from 'nanoid'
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
  addExperience: (id?: string) => void
  updateExperience: (
    id: string,
    patch: Partial<Omit<ResumeData['experience'][number], 'id'>>,
  ) => void
  removeExperience: (id: string) => void
  addBullet: (expId: string) => void
  updateBullet: (expId: string, index: number, value: string) => void
  removeBullet: (expId: string, index: number) => void
  addEducation: () => void
  updateEducation: (id: string, patch: Partial<Omit<ResumeData['education'][number], 'id'>>) => void
  removeEducation: (id: string) => void
  addEducationBullet: (eduId: string) => void
  updateEducationBullet: (eduId: string, index: number, value: string) => void
  removeEducationBullet: (eduId: string, index: number) => void
  addSkill: (name: string, category: string) => void
  updateSkill: (id: string, patch: Partial<Omit<ResumeData['skills'][number], 'id'>>) => void
  removeSkill: (id: string) => void
  renameSkillCategory: (from: string, to: string) => void
  addLanguage: () => void
  updateLanguage: (id: string, patch: Partial<Omit<ResumeData['languages'][number], 'id'>>) => void
  removeLanguage: (id: string) => void
  addProject: () => void
  updateProject: (id: string, patch: Partial<Omit<ResumeData['projects'][number], 'id'>>) => void
  removeProject: (id: string) => void
  setShowMadeWithProsume: (v: boolean) => void
}

const initialData: ResumeData = {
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
  addExperience: (id) =>
    set((s) => ({
      data: {
        ...s.data,
        experience: [
          ...s.data.experience,
          { id: id ?? nanoid(), role: '', company: '', startDate: '', endDate: '', bullets: [''] },
        ],
        meta: { ...s.data.meta, updatedAt: new Date().toISOString() },
      },
    })),
  updateExperience: (id, patch) =>
    set((s) => ({
      data: {
        ...s.data,
        experience: s.data.experience.map((e) => (e.id === id ? { ...e, ...patch } : e)),
        meta: { ...s.data.meta, updatedAt: new Date().toISOString() },
      },
    })),
  removeExperience: (id) =>
    set((s) => ({
      data: {
        ...s.data,
        experience: s.data.experience.filter((e) => e.id !== id),
        meta: { ...s.data.meta, updatedAt: new Date().toISOString() },
      },
    })),
  addBullet: (expId) =>
    set((s) => ({
      data: {
        ...s.data,
        experience: s.data.experience.map((e) =>
          e.id === expId ? { ...e, bullets: [...e.bullets, ''] } : e,
        ),
        meta: { ...s.data.meta, updatedAt: new Date().toISOString() },
      },
    })),
  updateBullet: (expId, index, value) =>
    set((s) => ({
      data: {
        ...s.data,
        experience: s.data.experience.map((e) =>
          e.id === expId
            ? { ...e, bullets: e.bullets.map((b, i) => (i === index ? value : b)) }
            : e,
        ),
        meta: { ...s.data.meta, updatedAt: new Date().toISOString() },
      },
    })),
  removeBullet: (expId, index) =>
    set((s) => ({
      data: {
        ...s.data,
        experience: s.data.experience.map((e) =>
          e.id === expId ? { ...e, bullets: e.bullets.filter((_, i) => i !== index) } : e,
        ),
        meta: { ...s.data.meta, updatedAt: new Date().toISOString() },
      },
    })),
  addEducation: () =>
    set((s) => ({
      data: {
        ...s.data,
        education: [
          ...s.data.education,
          { id: nanoid(), degree: '', institution: '', startDate: '', endDate: '', bullets: [''] },
        ],
        meta: { ...s.data.meta, updatedAt: new Date().toISOString() },
      },
    })),
  updateEducation: (id, patch) =>
    set((s) => ({
      data: {
        ...s.data,
        education: s.data.education.map((e) => (e.id === id ? { ...e, ...patch } : e)),
        meta: { ...s.data.meta, updatedAt: new Date().toISOString() },
      },
    })),
  removeEducation: (id) =>
    set((s) => ({
      data: {
        ...s.data,
        education: s.data.education.filter((e) => e.id !== id),
        meta: { ...s.data.meta, updatedAt: new Date().toISOString() },
      },
    })),
  addEducationBullet: (eduId) =>
    set((s) => ({
      data: {
        ...s.data,
        education: s.data.education.map((e) =>
          e.id === eduId ? { ...e, bullets: [...e.bullets, ''] } : e,
        ),
        meta: { ...s.data.meta, updatedAt: new Date().toISOString() },
      },
    })),
  updateEducationBullet: (eduId, index, value) =>
    set((s) => ({
      data: {
        ...s.data,
        education: s.data.education.map((e) =>
          e.id === eduId
            ? { ...e, bullets: e.bullets.map((b, i) => (i === index ? value : b)) }
            : e,
        ),
        meta: { ...s.data.meta, updatedAt: new Date().toISOString() },
      },
    })),
  removeEducationBullet: (eduId, index) =>
    set((s) => ({
      data: {
        ...s.data,
        education: s.data.education.map((e) =>
          e.id === eduId ? { ...e, bullets: e.bullets.filter((_, i) => i !== index) } : e,
        ),
        meta: { ...s.data.meta, updatedAt: new Date().toISOString() },
      },
    })),
  addSkill: (name, category) =>
    set((s) => ({
      data: {
        ...s.data,
        skills: [...s.data.skills, { id: nanoid(), name, category, level: 3 }],
        meta: { ...s.data.meta, updatedAt: new Date().toISOString() },
      },
    })),
  updateSkill: (id, patch) =>
    set((s) => ({
      data: {
        ...s.data,
        skills: s.data.skills.map((sk) => (sk.id === id ? { ...sk, ...patch } : sk)),
        meta: { ...s.data.meta, updatedAt: new Date().toISOString() },
      },
    })),
  removeSkill: (id) =>
    set((s) => ({
      data: {
        ...s.data,
        skills: s.data.skills.filter((sk) => sk.id !== id),
        meta: { ...s.data.meta, updatedAt: new Date().toISOString() },
      },
    })),
  renameSkillCategory: (from, to) =>
    set((s) => ({
      data: {
        ...s.data,
        skills: s.data.skills.map((sk) => (sk.category === from ? { ...sk, category: to } : sk)),
        meta: { ...s.data.meta, updatedAt: new Date().toISOString() },
      },
    })),
  addLanguage: () =>
    set((s) => ({
      data: {
        ...s.data,
        languages: [...s.data.languages, { id: nanoid(), name: '', proficiency: '' }],
        meta: { ...s.data.meta, updatedAt: new Date().toISOString() },
      },
    })),
  updateLanguage: (id, patch) =>
    set((s) => ({
      data: {
        ...s.data,
        languages: s.data.languages.map((l) => (l.id === id ? { ...l, ...patch } : l)),
        meta: { ...s.data.meta, updatedAt: new Date().toISOString() },
      },
    })),
  removeLanguage: (id) =>
    set((s) => ({
      data: {
        ...s.data,
        languages: s.data.languages.filter((l) => l.id !== id),
        meta: { ...s.data.meta, updatedAt: new Date().toISOString() },
      },
    })),
  addProject: () =>
    set((s) => ({
      data: {
        ...s.data,
        projects: [...s.data.projects, { id: nanoid(), name: '', link: '', description: '' }],
        meta: { ...s.data.meta, updatedAt: new Date().toISOString() },
      },
    })),
  updateProject: (id, patch) =>
    set((s) => ({
      data: {
        ...s.data,
        projects: s.data.projects.map((p) => (p.id === id ? { ...p, ...patch } : p)),
        meta: { ...s.data.meta, updatedAt: new Date().toISOString() },
      },
    })),
  removeProject: (id) =>
    set((s) => ({
      data: {
        ...s.data,
        projects: s.data.projects.filter((p) => p.id !== id),
        meta: { ...s.data.meta, updatedAt: new Date().toISOString() },
      },
    })),
  setShowMadeWithProsume: (v) =>
    set((s) => ({
      data: {
        ...s.data,
        meta: { ...s.data.meta, showMadeWithProsume: v, updatedAt: new Date().toISOString() },
      },
    })),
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
