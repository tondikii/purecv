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
  meta: {
    templateId: 'ats-clean',
    updatedAt: new Date().toISOString(),
    showMadeWithProsume: false,
  },
}

describe('templates/types', () => {
  it('formatDateRange', () => {
    expect(formatDateRange('', '')).toBe('')
    expect(formatDateRange('2021-06', '')).toBe('Jun 2021 – Present')
    expect(formatDateRange('', '2024-02')).toBe('Feb 2024')
    expect(formatDateRange('2021-06', '2024-02')).toBe('Jun 2021 – Feb 2024')
    expect(formatDateRange('2021-06-14', '2021-08-02')).toBe('14 Jun 2021 – 2 Aug 2021')
  })
  it('hasContent false for empty, true when has data', () => {
    expect(hasContent(empty)).toBe(false)
    expect(hasContent({ ...empty, personalInfo: { ...empty.personalInfo, name: 'Alex' } })).toBe(
      true,
    )
  })
})
