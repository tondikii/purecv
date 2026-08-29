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
    expect(screen.getByText(/No experience yet/)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Add experience' }))
    expect(useResumeStore.getState().data.experience).toHaveLength(1)
    // typing into role updates store
    const roleInputs = screen.getAllByLabelText('Role')
    await user.type(roleInputs[0], 'Engineer')
    expect(useResumeStore.getState().data.experience[0].role).toBe('Engineer')
  })

  it('Company combobox suggests curated master data', async () => {
    const user = userEvent.setup()
    render(<ExperienceSection />)
    await user.click(screen.getByRole('button', { name: 'Add experience' }))
    await user.type(screen.getByLabelText('Company'), 'Goog')
    expect(await screen.findByText('Google')).toBeInTheDocument()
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

  it('Enter in achievement adds a new bullet', async () => {
    const user = userEvent.setup()
    render(<ExperienceSection />)
    await user.click(screen.getByRole('button', { name: 'Add experience' }))
    // let the focus-on-new-entry rAF settle, then click the bullet (realistic timing)
    await new Promise((r) => setTimeout(r, 60))
    const firstBullet = screen.getByLabelText('Achievement 1')
    await user.click(firstBullet)
    await user.keyboard('Did something[Enter]')
    // new bullet added and focused
    const exp = useResumeStore.getState().data.experience[0]
    expect(exp.bullets).toEqual(['Did something', ''])
    await new Promise((r) => setTimeout(r, 50))
    expect(document.activeElement).toBe(screen.getByLabelText('Achievement 2'))
  })

  it('renders a custom (non-native) date picker', async () => {
    useResumeStore.getState().addExperience()
    render(<ExperienceSection />)
    // native month input must not be used
    expect(document.querySelector('input[type="month"]')).toBeNull()
    // two trigger buttons showing "Select date"
    const triggers = screen.getAllByRole('button', { name: /Select date/i })
    expect(triggers).toHaveLength(2)
  })
})
