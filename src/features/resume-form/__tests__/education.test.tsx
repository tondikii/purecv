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
          showMadeWithProsume: false,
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

  it('Degree and Institution comboboxes suggest curated master data', async () => {
    const user = userEvent.setup()
    render(<EducationSection />)
    await user.click(screen.getByRole('button', { name: 'Add education' }))
    // typing into the combobox opens a dropdown with matching options
    await user.type(screen.getByLabelText('Degree'), 'BSc')
    expect((await screen.findAllByText('BSc')).length).toBeGreaterThan(0)
    await user.type(screen.getByLabelText('Institution'), 'Toronto')
    expect(await screen.findByText('University of Toronto')).toBeInTheDocument()
  })

  it('adds, updates and removes achievements', async () => {
    const user = userEvent.setup()
    render(<EducationSection />)
    await user.click(screen.getByRole('button', { name: 'Add education' }))
    // adding an entry seeds one empty achievement bullet
    const edu = useResumeStore.getState().data.education[0]
    expect(edu.bullets).toEqual([''])
    const firstBullet = screen.getByLabelText('Achievement 1')
    await user.type(firstBullet, "Dean's List")
    expect(useResumeStore.getState().data.education[0].bullets).toEqual(["Dean's List"])
    // Enter adds a new bullet
    await user.keyboard('{Enter}')
    await user.type(screen.getByLabelText('Achievement 2'), 'Honours grad')
    expect(useResumeStore.getState().data.education[0].bullets).toEqual([
      "Dean's List",
      'Honours grad',
    ])
    // remove the first achievement
    await user.click(screen.getByRole('button', { name: 'Remove achievement 1' }))
    expect(useResumeStore.getState().data.education[0].bullets).toEqual(['Honours grad'])
  })

  it('renders a custom (non-native) date picker', async () => {
    useResumeStore.getState().addEducation()
    render(<EducationSection />)
    expect(document.querySelector('input[type="month"]')).toBeNull()
    const triggers = screen.getAllByRole('button', { name: /Select date/i })
    expect(triggers).toHaveLength(2)
  })
})
