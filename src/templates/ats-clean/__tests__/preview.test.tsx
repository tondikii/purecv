import { render } from '@testing-library/react'
import { describe, it, expect } from 'vitest'

import { demoResume } from '../../../data/demoResume'
import type { ResumeData } from '../../../types/resume'
import { AtsCleanPreview } from '../AtsCleanPreview'

const minimal: ResumeData = {
  personalInfo: {
    name: 'Alex',
    title: 'Eng',
    email: 'a@b.com',
    phone: '',
    location: '',
    website: '',
  },
  summary: 'Summary',
  experience: [
    {
      id: '1',
      role: 'R',
      company: 'C',
      startDate: '2021-06',
      endDate: '2022-01',
      bullets: ['Did thing'],
    },
  ],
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

describe('AtsCleanPreview', () => {
  it('renders minimal without throw', () => {
    expect(() => render(<AtsCleanPreview data={minimal} />)).not.toThrow()
  })
  it('renders full demo without throw', () => {
    expect(() => render(<AtsCleanPreview data={demoResume} />)).not.toThrow()
  })
  it('renders empty without throw and hides sections', () => {
    const { container } = render(<AtsCleanPreview data={empty} />)
    expect(container.textContent).toContain('Your Name')
    // empty experience section should not appear
    expect(container.textContent).not.toContain('Experience')
  })
})
