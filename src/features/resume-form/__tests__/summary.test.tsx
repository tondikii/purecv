import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, beforeEach } from 'vitest'

import { SummarySection } from '../summary-section'
import { useResumeStore } from '../../../stores/resumeStore'

describe('SummarySection', () => {
  beforeEach(() => {
    useResumeStore.setState({
      data: {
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
      },
    })
  })

  it('typing updates store', async () => {
    const user = userEvent.setup()
    render(<SummarySection />)
    const textarea = screen.getByLabelText('Professional summary')
    await user.type(textarea, 'Hello world')
    expect(useResumeStore.getState().data.summary).toBe('Hello world')
  })
})
