import { describe, it, expect } from 'vitest'

import { parseResumeData, safeParseResumeData } from '../schema'

const validFull = {
  personalInfo: {
    name: 'Alex Morgan',
    title: 'Marketing Coordinator',
    email: 'alex@example.com',
    phone: '+1-555-0100',
    location: 'Toronto, Canada',
    website: 'https://alexmorgan.example.com',
  },
  summary: 'Marketing coordinator with 4 years of experience.',
  experience: [
    {
      id: 'exp1',
      role: 'Marketing Coordinator',
      company: 'Northstar Labs',
      startDate: '2021-06',
      endDate: '2024-01',
      bullets: ['Grew newsletter open rate by 22%', 'Cut onboarding time by 30%'],
    },
  ],
  education: [
    {
      id: 'edu1',
      degree: 'B.A. Communications',
      institution: 'University of Toronto',
      startDate: '2017-09',
      endDate: '2021-05',
      bullets: ["Dean's List, 2018", 'Graduated with honours'],
    },
  ],
  skills: [{ id: 'sk1', name: 'SEO', category: 'Marketing', level: 4 }],
  languages: [{ id: 'l1', name: 'English', proficiency: 'Native' }],
  projects: [
    { id: 'p1', name: 'Campaign Site', link: 'https://example.com', description: 'Built site' },
  ],
  meta: {
    templateId: 'ats-clean' as const,
    updatedAt: new Date().toISOString(),
    showMadeWithProsume: false,
  },
}

describe('resumeDataSchema', () => {
  it('valid full data passes', () => {
    expect(() => parseResumeData(validFull)).not.toThrow()
    const parsed = parseResumeData(validFull)
    expect(parsed.personalInfo.name).toBe('Alex Morgan')
  })

  it('safeParse returns success for valid', () => {
    const result = safeParseResumeData(validFull)
    expect(result.success).toBe(true)
  })

  it('legacy education entries without bullets default to empty array', () => {
    const legacy = {
      ...validFull,
      education: [
        {
          id: 'edu-old',
          degree: 'B.A.',
          institution: 'Old U',
          startDate: '2017-09',
          endDate: '2021-05',
          // `bullets` intentionally missing — saved before education achievements existed
        },
      ],
    }
    const result = safeParseResumeData(legacy)
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.education[0].bullets).toEqual([])
    }
  })

  it('empty strings allowed for optional fields', () => {
    const empty = {
      ...validFull,
      personalInfo: { name: '', title: '', email: '', phone: '', location: '', website: '' },
      summary: '',
      experience: [],
      education: [],
      skills: [],
      languages: [],
      projects: [],
    }
    expect(() => parseResumeData(empty)).not.toThrow()
  })

  it('empty website and email allowed', () => {
    const data = {
      ...validFull,
      personalInfo: { ...validFull.personalInfo, email: '', website: '' },
    }
    expect(safeParseResumeData(data).success).toBe(true)
  })

  it('fails when missing id', () => {
    const bad = {
      ...validFull,
      experience: [{ role: 'No id', company: 'X', startDate: '', endDate: '', bullets: [] }],
    }
    const result = safeParseResumeData(bad)
    expect(result.success).toBe(false)
  })

  it('fails when skill level 6', () => {
    const bad = { ...validFull, skills: [{ id: 'sk1', name: 'SEO', category: '', level: 6 }] }
    expect(safeParseResumeData(bad).success).toBe(false)
  })

  it('fails when level 0', () => {
    const bad = { ...validFull, skills: [{ id: 'sk1', name: 'SEO', category: '', level: 0 }] }
    expect(safeParseResumeData(bad).success).toBe(false)
  })

  it('fails when date is not YYYY-MM', () => {
    const bad = {
      ...validFull,
      experience: [
        {
          id: 'exp1',
          role: 'R',
          company: 'C',
          startDate: '2021/06',
          endDate: '2024-01',
          bullets: [],
        },
      ],
    }
    expect(safeParseResumeData(bad).success).toBe(false)
  })

  it('fails when email is invalid and non-empty', () => {
    const bad = { ...validFull, personalInfo: { ...validFull.personalInfo, email: 'not-an-email' } }
    expect(safeParseResumeData(bad).success).toBe(false)
  })

  it('fails when templateId invalid', () => {
    const bad = { ...validFull, meta: { ...validFull.meta, templateId: 'invalid' } }
    expect(safeParseResumeData(bad as unknown).success).toBe(false)
  })
})
