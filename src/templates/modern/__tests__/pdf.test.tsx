import { pdf } from '@react-pdf/renderer'
import { describe, it, expect } from 'vitest'

import { demoResume } from '../../../data/demoResume'
import type { ResumeData } from '../../../types/resume'
import { ModernPdf } from '../ModernPdf'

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
  skills: [{ id: 's1', name: 'SEO', category: '', level: 3 }],
  languages: [],
  projects: [],
  meta: { templateId: 'modern', updatedAt: new Date().toISOString(), showMadeWithProsume: false },
}

const empty: ResumeData = {
  personalInfo: { name: '', title: '', email: '', phone: '', location: '', website: '' },
  summary: '',
  experience: [],
  education: [],
  skills: [],
  languages: [],
  projects: [],
  meta: { templateId: 'modern', updatedAt: new Date().toISOString(), showMadeWithProsume: false },
}

describe('ModernPdf', () => {
  it('renders minimal without throw', async () => {
    await expect(pdf(<ModernPdf data={minimal} />).toString()).resolves.toBeDefined()
  })
  it('renders full without throw', async () => {
    await expect(pdf(<ModernPdf data={demoResume} />).toString()).resolves.toBeDefined()
  })
  it('renders empty without throw', async () => {
    await expect(pdf(<ModernPdf data={empty} />).toString()).resolves.toBeDefined()
  })
})
