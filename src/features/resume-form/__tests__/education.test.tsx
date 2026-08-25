import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, beforeEach } from 'vitest'

import { EducationSection } from '../education-section'
import { useResumeStore } from '../../../stores/resumeStore'

describe('EducationSection', () => {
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
          showMadeWithPureCV: false,
        },
      },
    })
  })
  it('adds and updates', async () => {
    const user = userEvent.setup()
    render(<EducationSection />)
    await user.click(screen.getByRole('button', { name: 'Add education' }))
    expect(useResumeStore.getState().data.education).toHaveLength(1)
    const degree = screen.getByLabelText('Degree')
    await user.type(degree, 'BSc')
    expect(useResumeStore.getState().data.education[0].degree).toBe('BSc')
  })
})
