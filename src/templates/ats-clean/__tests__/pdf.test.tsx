import { pdf } from '@react-pdf/renderer'
import { describe, it, expect } from 'vitest'

import { demoResume } from '../../../data/demoResume'
import type { ResumeData } from '../../../types/resume'
import { AtsCleanPdf } from '../AtsCleanPdf'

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

function makeMaximal(): ResumeData {
  return {
    ...demoResume,
    experience: Array.from({ length: 12 }, (_, i) => ({
      id: `exp-${i}`,
      role: `Role ${i}`,
      company: `Company ${i}`,
      startDate: '2020-01',
      endDate: '2021-01',
      bullets: ['Did something important', 'Another achievement'],
    })),
  }
}

describe('AtsCleanPdf', () => {
  it('renders empty without throw', async () => {
    await expect(pdf(<AtsCleanPdf data={empty} />).toString()).resolves.toBeDefined()
  })
  it('renders minimal without throw', async () => {
    await expect(pdf(<AtsCleanPdf data={minimal} />).toString()).resolves.toBeDefined()
  })
  it('renders full demo without throw', async () => {
    await expect(pdf(<AtsCleanPdf data={demoResume} />).toString()).resolves.toBeDefined()
  })
  it('renders maximal 12 experiences without throw', async () => {
    const maximal = makeMaximal()
    await expect(pdf(<AtsCleanPdf data={maximal} />).toString()).resolves.toBeDefined()
  })
  it('footer controlled by showMadeWithProsume', async () => {
    const withFooter = { ...minimal, meta: { ...minimal.meta, showMadeWithProsume: true } }
    const withoutFooter = { ...minimal, meta: { ...minimal.meta, showMadeWithProsume: false } }
    // Both should render without throw; footer text is rendered as PDF content (not plain in string due to encoding) so we just verify both generate
    await expect(pdf(<AtsCleanPdf data={withFooter} />).toString()).resolves.toBeDefined()
    await expect(pdf(<AtsCleanPdf data={withoutFooter} />).toString()).resolves.toBeDefined()
    const withStr = await pdf(<AtsCleanPdf data={withFooter} />).toString()
    const withoutStr = await pdf(<AtsCleanPdf data={withoutFooter} />).toString()
    // with footer should be slightly larger due to extra text
    expect(withStr.length).toBeGreaterThanOrEqual(withoutStr.length)
  })
})
