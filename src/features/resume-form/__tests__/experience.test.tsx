import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, beforeEach } from 'vitest'

import { ExperienceSection } from '../experience-section'
import { useResumeStore } from '../../../stores/resumeStore'

describe('ExperienceSection', () => {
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

  it('shows empty state and adds experience', async () => {
    const user = userEvent.setup()
    render(<ExperienceSection />)
    expect(screen.getByText(/Nothing here yet/)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Add experience' }))
    expect(useResumeStore.getState().data.experience).toHaveLength(1)
    // typing into role updates store
    const roleInputs = screen.getAllByLabelText('Role')
    await user.type(roleInputs[0], 'Engineer')
    expect(useResumeStore.getState().data.experience[0].role).toBe('Engineer')
  })

  it('adds 3, removes middle, asserts order', async () => {
    const user = userEvent.setup()
    render(<ExperienceSection />)
    const addBtn = screen.getByRole('button', { name: 'Add experience' })
    await user.click(addBtn)
    await user.click(addBtn)
    await user.click(addBtn)
    // set roles
    const roles = screen.getAllByLabelText('Role')
    await user.clear(roles[0])
    await user.type(roles[0], 'First')
    await user.clear(roles[1])
    await user.type(roles[1], 'Second')
    await user.clear(roles[2])
    await user.type(roles[2], 'Third')
    expect(useResumeStore.getState().data.experience.map((e) => e.role)).toEqual([
      'First',
      'Second',
      'Third',
    ])
    // remove middle
    const removeBtns = screen.getAllByRole('button', { name: 'Remove experience' })
    await user.click(removeBtns[1])
    expect(useResumeStore.getState().data.experience.map((e) => e.role)).toEqual(['First', 'Third'])
  })

  it('focus moves to new entry', async () => {
    const user = userEvent.setup()
    render(<ExperienceSection />)
    await user.click(screen.getByRole('button', { name: 'Add experience' }))
    // wait for focus
    await new Promise((r) => setTimeout(r, 50))
    const roleInput = screen.getByLabelText('Role') as HTMLInputElement
    expect(document.activeElement).toBe(roleInput)
  })
})
