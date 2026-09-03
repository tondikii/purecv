import { pdf } from '@react-pdf/renderer'
import { describe, it, expect } from 'vitest'

import { demoResume } from '../../../data/demoResume'
import type { ResumeData } from '../../../types/resume'
import { MinimalPdf } from '../MinimalPdf'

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

describe('MinimalPdf', () => {
  it('renders minimal without throw', async () => {
    await expect(pdf(<MinimalPdf data={minimal} />).toString()).resolves.toBeDefined()
  })
  it('renders full without throw', async () => {
    await expect(pdf(<MinimalPdf data={demoResume} />).toString()).resolves.toBeDefined()
  })
})
