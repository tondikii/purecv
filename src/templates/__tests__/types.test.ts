import { describe, it, expect } from 'vitest'

import { formatDateRange, hasContent } from '../types'
import type { ResumeData } from '../../types/resume'

const empty: ResumeData = {
  personalInfo: { name: '', title: '', email: '', phone: '', location: '', website: '' },
  summary: '',
  experience: [],
  education: [],
  skills: [],
  languages: [],
  projects: [],
  meta: { templateId: 'ats-clean', updatedAt: new Date().toISOString(), showMadeWithPureCV: false },
}

describe('templates/types', () => {
  it('formatDateRange', () => {
    expect(formatDateRange('', '')).toBe('')
    expect(formatDateRange('2021-06', '')).toBe('2021-06 – Present')
    expect(formatDateRange('', '2024-02')).toBe('2024-02')
    expect(formatDateRange('2021-06', '2024-02')).toBe('2021-06 – 2024-02')
  })
  it('hasContent false for empty, true when has data', () => {
    expect(hasContent(empty)).toBe(false)
    expect(hasContent({ ...empty, personalInfo: { ...empty.personalInfo, name: 'Alex' } })).toBe(
      true,
    )
  })
})
