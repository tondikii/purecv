import { z } from 'zod'

const templateIdSchema = z.enum(['ats-clean', 'modern', 'minimal'])

const isoDateSchema = z
  .string()
  .refine((v) => v === '' || /^\d{4}-(0[1-9]|1[0-2])(-(0[1-9]|[12]\d|3[01]))?$/.test(v), {
    message: 'Date must be YYYY-MM or YYYY-MM-DD, or empty',
  })

const personalInfoSchema = z.object({
  name: z.string(),
  title: z.string(),
  email: z.string().refine((v) => v === '' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), {
    message: 'Invalid email',
  }),
  phone: z.string(),
  location: z.string(),
  website: z
    .string()
    .refine((v) => v === '' || /^https?:\/\/.+/.test(v) || /^[\w.-]+\.[\w.-]+/.test(v), {
      message: 'Invalid website',
    }),
})

const experienceEntrySchema = z.object({
  id: z.string().min(1),
  role: z.string(),
  company: z.string(),
  startDate: isoDateSchema,
  endDate: isoDateSchema,
  bullets: z.array(z.string()),
})

const educationEntrySchema = z.object({
  id: z.string().min(1),
  degree: z.string(),
  institution: z.string(),
  startDate: isoDateSchema,
  endDate: isoDateSchema,
  // Backward-compatible: resumes saved before achievements existed in education have no `bullets`.
  bullets: z.array(z.string()).default([]),
})

const skillEntrySchema = z.object({
  id: z.string().min(1),
  name: z.string(),
  category: z.string(),
  level: z.number().int().min(1).max(5),
})

const languageEntrySchema = z.object({
  id: z.string().min(1),
  name: z.string(),
  proficiency: z.string(),
})

const projectEntrySchema = z.object({
  id: z.string().min(1),
  name: z.string(),
  link: z.string(),
  description: z.string(),
})

const metaSchema = z.object({
  templateId: templateIdSchema,
  updatedAt: z.string(),
  showMadeWithProsume: z.boolean(),
})

export const resumeDataSchema = z.object({
  personalInfo: personalInfoSchema,
  summary: z.string(),
  experience: z.array(experienceEntrySchema),
  education: z.array(educationEntrySchema),
  skills: z.array(skillEntrySchema),
  languages: z.array(languageEntrySchema),
  projects: z.array(projectEntrySchema),
  meta: metaSchema,
})

export type ResumeDataValidated = z.infer<typeof resumeDataSchema>

export function parseResumeData(data: unknown) {
  return resumeDataSchema.parse(data)
}

export function safeParseResumeData(data: unknown) {
  return resumeDataSchema.safeParse(data)
}
