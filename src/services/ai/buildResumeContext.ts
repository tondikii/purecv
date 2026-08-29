import type { ResumeData } from '../../types/resume'
import { useResumeStore } from '../../stores/resumeStore'
import { formatIsoDate } from '../../lib/date'

/**
 * buildResumeContext — extracts & summarizes every FILLED resume field into one
 * structured context object that gets embedded (as compact JSON) in Groq prompts.
 *
 * This is the single source of truth for "collect all relevant data" so
 * generateSummary() and generateAchievements() never duplicate or diverge in
 * what they send. Empty/blank fields are skipped entirely — no "N/A" markers.
 */

export type SkillContext = {
  name: string
  category?: string
}

export type ExperienceContext = {
  role?: string
  company?: string
  period?: string
  bullets?: string[]
}

export type EducationContext = {
  degree?: string
  institution?: string
  period?: string
  bullets?: string[]
}

export type ProjectContext = {
  name?: string
  link?: string
  description?: string
}

export type LanguageContext = {
  name: string
  proficiency?: string
}

export type AiResumeContext = {
  skills?: SkillContext[]
  experience?: ExperienceContext[]
  education?: EducationContext[]
  projects?: ProjectContext[]
  languages?: LanguageContext[]
}

export type BuildResumeContextOptions = {
  /** When set, the context only carries this one experience entry (plus skills & projects). */
  forExperienceId?: string
  /** When set, the context only carries this one education entry (plus skills & projects). */
  forEducationId?: string
  /** When set, the context only carries this one project entry (plus skills & experience). */
  forProjectId?: string
}

function isBlank(value: string | undefined | null): boolean {
  return value === undefined || value === null || value.trim() === ''
}

function buildPeriod(startIso: string, endIso: string): string | undefined {
  const start = formatIsoDate(startIso)
  const end = formatIsoDate(endIso)
  if (!start && !end) return undefined
  if (start && end) return `${start} – ${end}`
  return start || end
}

function buildSkills(data: ResumeData): SkillContext[] | undefined {
  const skills = data.skills
    .filter((sk) => !isBlank(sk.name))
    .map((sk) => {
      const entry: SkillContext = { name: sk.name.trim() }
      if (!isBlank(sk.category)) entry.category = sk.category.trim()
      return entry
    })
  return skills.length > 0 ? skills : undefined
}

function buildExperienceEntry(
  entry: ResumeData['experience'][number],
): ExperienceContext | undefined {
  const hasAnyContent =
    !isBlank(entry.role) ||
    !isBlank(entry.company) ||
    !isBlank(entry.startDate) ||
    !isBlank(entry.endDate) ||
    entry.bullets.some((b) => !isBlank(b))
  if (!hasAnyContent) return undefined

  const built: ExperienceContext = {}
  if (!isBlank(entry.role)) built.role = entry.role.trim()
  if (!isBlank(entry.company)) built.company = entry.company.trim()
  const period = buildPeriod(entry.startDate, entry.endDate)
  if (period) built.period = period
  const bullets = entry.bullets.filter((b) => !isBlank(b)).map((b) => b.trim())
  if (bullets.length > 0) built.bullets = bullets
  return built
}

function buildExperience(data: ResumeData): ExperienceContext[] | undefined {
  const experience = data.experience
    .map((e) => buildExperienceEntry(e))
    .filter((e): e is ExperienceContext => e !== undefined)
  return experience.length > 0 ? experience : undefined
}

function buildEducationEntry(entry: ResumeData['education'][number]): EducationContext | undefined {
  const hasAnyContent =
    !isBlank(entry.degree) ||
    !isBlank(entry.institution) ||
    !isBlank(entry.startDate) ||
    !isBlank(entry.endDate) ||
    entry.bullets.some((b) => !isBlank(b))
  if (!hasAnyContent) return undefined

  const built: EducationContext = {}
  if (!isBlank(entry.degree)) built.degree = entry.degree.trim()
  if (!isBlank(entry.institution)) built.institution = entry.institution.trim()
  const period = buildPeriod(entry.startDate, entry.endDate)
  if (period) built.period = period
  const bullets = entry.bullets.filter((b) => !isBlank(b)).map((b) => b.trim())
  if (bullets.length > 0) built.bullets = bullets
  return built
}

function buildEducation(data: ResumeData): EducationContext[] | undefined {
  const education = data.education
    .map((e) => buildEducationEntry(e))
    .filter((e): e is EducationContext => e !== undefined)
  return education.length > 0 ? education : undefined
}

function buildProjectEntry(entry: ResumeData['projects'][number]): ProjectContext | undefined {
  if (isBlank(entry.name) && isBlank(entry.description)) return undefined
  const built: ProjectContext = {}
  if (!isBlank(entry.name)) built.name = entry.name.trim()
  if (!isBlank(entry.link)) built.link = entry.link.trim()
  if (!isBlank(entry.description)) built.description = entry.description.trim()
  return built
}

function buildProjects(data: ResumeData): ProjectContext[] | undefined {
  const projects = data.projects
    .map((p) => buildProjectEntry(p))
    .filter((p): p is ProjectContext => p !== undefined)
  return projects.length > 0 ? projects : undefined
}

function buildLanguages(data: ResumeData): LanguageContext[] | undefined {
  const languages = data.languages
    .filter((l) => !isBlank(l.name))
    .map((l) => {
      const built: LanguageContext = { name: l.name.trim() }
      if (!isBlank(l.proficiency)) built.proficiency = l.proficiency.trim()
      return built
    })
  return languages.length > 0 ? languages : undefined
}

export function buildResumeContext(
  data: ResumeData,
  options?: BuildResumeContextOptions,
): AiResumeContext {
  // Focused context for a single entry (used by the per-entry AI generators):
  // the entry itself + the supporting reference sections for that generator.
  if (options?.forExperienceId) {
    const context: AiResumeContext = {}
    const entry = data.experience.find((e) => e.id === options.forExperienceId)
    if (entry) {
      const built = buildExperienceEntry(entry)
      if (built) context.experience = [built]
    }
    const skills = buildSkills(data)
    const projects = buildProjects(data)
    if (skills) context.skills = skills
    if (projects) context.projects = projects
    return context
  }

  if (options?.forEducationId) {
    const context: AiResumeContext = {}
    const entry = data.education.find((e) => e.id === options.forEducationId)
    if (entry) {
      const built = buildEducationEntry(entry)
      if (built) context.education = [built]
    }
    const skills = buildSkills(data)
    const projects = buildProjects(data)
    if (skills) context.skills = skills
    if (projects) context.projects = projects
    return context
  }

  if (options?.forProjectId) {
    const context: AiResumeContext = {}
    const entry = data.projects.find((p) => p.id === options.forProjectId)
    if (entry) {
      const built = buildProjectEntry(entry)
      if (built) context.projects = [built]
    }
    const skills = buildSkills(data)
    const experience = buildExperience(data)
    if (skills) context.skills = skills
    if (experience) context.experience = experience
    return context
  }

  const context: AiResumeContext = {}
  const skills = buildSkills(data)
  const experience = buildExperience(data)
  const education = buildEducation(data)
  const projects = buildProjects(data)
  const languages = buildLanguages(data)
  if (skills) context.skills = skills
  if (experience) context.experience = experience
  if (education) context.education = education
  if (projects) context.projects = projects
  if (languages) context.languages = languages
  return context
}

/** Reads the current resume from the Zustand store and builds a context from it. */
export function buildResumeContextFromStore(options?: BuildResumeContextOptions): AiResumeContext {
  return buildResumeContext(useResumeStore.getState().data, options)
}

/**
 * True when the user has filled skills, experience, education, projects, or
 * languages — i.e. there is supporting data beyond an empty summary field.
 */
export function hasSupportingResumeData(data: ResumeData): boolean {
  return (
    data.skills.some((sk) => !isBlank(sk.name)) ||
    data.experience.some(
      (e) =>
        !isBlank(e.role) ||
        !isBlank(e.company) ||
        !isBlank(e.startDate) ||
        !isBlank(e.endDate) ||
        e.bullets.some((b) => !isBlank(b)),
    ) ||
    data.education.some(
      (e) => !isBlank(e.degree) || !isBlank(e.institution) || e.bullets.some((b) => !isBlank(b)),
    ) ||
    data.projects.some((p) => !isBlank(p.name) || !isBlank(p.description)) ||
    data.languages.some((l) => !isBlank(l.name))
  )
}

/** True when the user has skills or projects — the supporting context for achievement bullets. */
export function hasSkillsOrProjects(data: ResumeData): boolean {
  return (
    data.skills.some((sk) => !isBlank(sk.name)) ||
    data.projects.some((p) => !isBlank(p.name) || !isBlank(p.description))
  )
}

/**
 * True when the user has skills or experience — the supporting context for
 * project descriptions (skills ≈ tech stack, experience ≈ role framing).
 */
export function hasSkillsOrExperience(data: ResumeData): boolean {
  return (
    data.skills.some((sk) => !isBlank(sk.name)) ||
    data.experience.some(
      (e) => !isBlank(e.role) || !isBlank(e.company) || e.bullets.some((b) => !isBlank(b)),
    )
  )
}
