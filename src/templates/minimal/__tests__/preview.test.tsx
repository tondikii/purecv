import { render } from '@testing-library/react'
import { describe, it, expect } from 'vitest'

import { demoResume } from '../../../data/demoResume'
import type { ResumeData } from '../../../types/resume'
import { MinimalPreview } from '../MinimalPreview'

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
  meta: { templateId: 'minimal', updatedAt: new Date().toISOString(), showMadeWithProsume: false },
}

describe('MinimalPreview', () => {
  it('renders minimal without throw', () => {
    expect(() => render(<MinimalPreview data={minimal} />)).not.toThrow()
  })
  it('renders full without throw', () => {
    expect(() => render(<MinimalPreview data={demoResume} />)).not.toThrow()
  })
})
