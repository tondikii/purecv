export type TemplateId = 'ats-clean' | 'modern' | 'minimal'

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
    bullets: string[]
  }>
  skills: Array<{ id: string; name: string; category: string; level: number }>
  languages: Array<{ id: string; name: string; proficiency: string }>
  projects: Array<{ id: string; name: string; link: string; description: string }>
  meta: {
    templateId: TemplateId
    updatedAt: string
    showMadeWithProsume: boolean
  }
}
