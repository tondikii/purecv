import { formatIsoDate } from '../lib/date'
import type { ResumeData } from '../types/resume'

export type TemplateProps = {
  data: ResumeData
}

export function formatDateRange(start: string, end: string): string {
  if (!start && !end) return ''
  if (!start) return formatIsoDate(end)
  if (!end) return `${formatIsoDate(start)} – Present`
  return `${formatIsoDate(start)} – ${formatIsoDate(end)}`
}

export function hasContent(data: ResumeData): boolean {
  return !!(
    data.personalInfo.name ||
    data.personalInfo.title ||
    data.summary ||
    data.experience.length ||
    data.education.length ||
    data.skills.length ||
    data.languages.length ||
    data.projects.length
  )
}

export function groupSkills(
  skills: ResumeData['skills'],
): Array<{ category: string; names: string[] }> {
  const map = new Map<string, string[]>()
  skills.forEach((sk) => {
    if (!sk.name.trim()) return
    const key = sk.category || 'General'
    const list = map.get(key) ?? []
    list.push(sk.name)
    map.set(key, list)
  })
  return [...map.entries()].map(([category, names]) => ({ category, names }))
}
