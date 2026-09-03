import { beforeEach, describe, expect, it, vi } from 'vitest'

import type { ResumeData } from '../../../types/resume'
import { useResumeStore } from '../../../stores/resumeStore'
import { demoResume } from '../../../data/demoResume'
import {
  buildResumeContext,
  buildResumeContextFromStore,
  hasSkillsOrExperience,
  hasSkillsOrProjects,
  hasSupportingResumeData,
} from '../buildResumeContext'

function emptyData(): ResumeData {
  return {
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
}

describe('buildResumeContext', () => {
  beforeEach(() => {
    useResumeStore.setState({ data: emptyData() })
  })

  it('returns an empty context for an empty resume (no empty keys, no N/A)', () => {
    const context = buildResumeContext(emptyData())
    expect(context).toEqual({})
    expect(hasSupportingResumeData(emptyData())).toBe(false)
  })

  it('only includes sections that have filled content', () => {
    const data = emptyData()
    data.skills = [
      { id: 's1', name: 'React', category: 'Frameworks', level: 4 },
      { id: 's2', name: 'TypeScript', category: '', level: 3 },
    ]
    data.experience = [
      {
        id: 'e1',
        role: 'Frontend Engineer',
        company: 'Acme',
        startDate: '',
        endDate: '',
        bullets: [''],
      },
    ]
    data.languages = [{ id: 'l1', name: '', proficiency: 'Native' }]

    const context = buildResumeContext(data)

    expect(context.skills).toEqual([
      { name: 'React', category: 'Frameworks' },
      { name: 'TypeScript' },
    ])
    expect(context.experience).toEqual([{ role: 'Frontend Engineer', company: 'Acme' }])
    // blank-language entries are dropped, and absent sections are omitted entirely
    expect(context.languages).toBeUndefined()
    expect('education' in context).toBe(false)
    expect('projects' in context).toBe(false)
    // no empty string / N/A anywhere
    expect(JSON.stringify(context)).not.toMatch(/N\/A|""|" "/)
  })

  it('skips blank fields inside an entry', () => {
    const data = emptyData()
    data.experience = [
      {
        id: 'e1',
        role: 'Designer',
        company: '',
        startDate: '2020-01',
        endDate: '',
        bullets: ['', ' Shipped a thing ', ''],
      },
    ]
    const context = buildResumeContext(data)
    const entry = context.experience?.[0]
    expect(entry).toEqual({ role: 'Designer', period: 'Jan 2020', bullets: ['Shipped a thing'] })
    expect('company' in entry!).toBe(false)
  })

  it('populates every section for the full demo resume', () => {
    const context = buildResumeContext(demoResume)
    expect(context.skills).toHaveLength(demoResume.skills.length)
    expect(context.experience).toHaveLength(demoResume.experience.length)
    expect(context.education).toHaveLength(demoResume.education.length)
    expect(context.projects).toHaveLength(demoResume.projects.length)
    expect(context.languages).toHaveLength(demoResume.languages.length)
    expect(hasSupportingResumeData(demoResume)).toBe(true)
  })

  it('builds a focused context for a single experience entry', () => {
    const data = emptyData()
    data.skills = [{ id: 's1', name: 'SQL', category: 'Tools', level: 3 }]
    data.projects = [{ id: 'p1', name: 'Dashboard', link: '', description: 'Internal analytics' }]
    data.experience = [
      {
        id: 'e1',
        role: 'Analyst',
        company: 'Co',
        startDate: '',
        endDate: '',
        bullets: ['Used SQL daily'],
      },
      { id: 'e2', role: 'Intern', company: 'Other', startDate: '', endDate: '', bullets: [''] },
    ]

    const context = buildResumeContext(data, { forExperienceId: 'e1' })

    expect(context.experience).toEqual([
      { role: 'Analyst', company: 'Co', bullets: ['Used SQL daily'] },
    ])
    expect(context.skills).toEqual([{ name: 'SQL', category: 'Tools' }])
    expect(context.projects).toEqual([{ name: 'Dashboard', description: 'Internal analytics' }])
    expect('education' in context).toBe(false)
    expect('languages' in context).toBe(false)
  })

  it('builds a focused context for a single education entry', () => {
    const data = emptyData()
    data.skills = [{ id: 's1', name: 'SQL', category: 'Tools', level: 3 }]
    data.projects = [{ id: 'p1', name: 'Capstone', link: '', description: 'ML model' }]
    data.education = [
      {
        id: 'ed1',
        degree: 'BSc CS',
        institution: 'Uni',
        startDate: '2015-09',
        endDate: '',
        bullets: [''],
      },
      { id: 'ed2', degree: 'MA', institution: 'Other', startDate: '', endDate: '', bullets: [''] },
    ]

    const context = buildResumeContext(data, { forEducationId: 'ed1' })

    expect(context.education).toEqual([
      { degree: 'BSc CS', institution: 'Uni', period: 'Sep 2015' },
    ])
    expect(context.skills).toEqual([{ name: 'SQL', category: 'Tools' }])
    expect(context.projects).toEqual([{ name: 'Capstone', description: 'ML model' }])
    expect('experience' in context).toBe(false)
    expect('languages' in context).toBe(false)
  })

  it('builds a focused context for a single project entry', () => {
    const data = emptyData()
    data.skills = [{ id: 's1', name: 'React', category: 'Frameworks', level: 4 }]
    data.experience = [
      {
        id: 'e1',
        role: 'Frontend Engineer',
        company: 'Acme',
        startDate: '',
        endDate: '',
        bullets: [''],
      },
    ]
    data.projects = [
      { id: 'p1', name: 'Dashboard', link: 'x.com', description: 'Internal analytics' },
      { id: 'p2', name: 'Other', link: '', description: 'Not this one' },
    ]

    const context = buildResumeContext(data, { forProjectId: 'p1' })

    expect(context.projects).toEqual([
      { name: 'Dashboard', link: 'x.com', description: 'Internal analytics' },
    ])
    expect(context.skills).toEqual([{ name: 'React', category: 'Frameworks' }])
    expect(context.experience).toEqual([{ role: 'Frontend Engineer', company: 'Acme' }])
    expect('education' in context).toBe(false)
    expect('languages' in context).toBe(false)
  })

  it('hasSkillsOrExperience reflects skills/experience presence', () => {
    expect(hasSkillsOrExperience(emptyData())).toBe(false)
    const data = emptyData()
    data.experience = [
      { id: 'e1', role: 'Dev', company: 'Co', startDate: '', endDate: '', bullets: [''] },
    ]
    expect(hasSkillsOrExperience(data)).toBe(true)
  })

  it('hasSkillsOrProjects reflects skills/projects presence', () => {
    expect(hasSkillsOrProjects(emptyData())).toBe(false)
    const data = emptyData()
    data.skills = [{ id: 's1', name: 'Figma', category: '', level: 2 }]
    expect(hasSkillsOrProjects(data)).toBe(true)
  })

  it('buildResumeContextFromStore reads the current store data', () => {
    useResumeStore.getState().setSummary('hello')
    useResumeStore.getState().addSkill('Sketch', 'Tools')
    const context = buildResumeContextFromStore()
    expect('summary' in context).toBe(false) // summary itself is not part of the AI context
    expect(context.skills).toEqual([{ name: 'Sketch', category: 'Tools' }])
  })

  it('never issues a network request', () => {
    const fetchSpy = vi.fn()
    vi.stubGlobal('fetch', fetchSpy)
    try {
      buildResumeContext(demoResume)
      buildResumeContextFromStore()
      expect(fetchSpy).not.toHaveBeenCalled()
    } finally {
      vi.unstubAllGlobals()
    }
  })
})
