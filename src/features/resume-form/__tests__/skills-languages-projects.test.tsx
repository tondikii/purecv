import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, beforeEach } from 'vitest'

import { LanguagesSection } from '../languages-section'
import { ProjectsSection } from '../projects-section'
import { SkillsSection } from '../skills-section'
import { useResumeStore } from '../../../stores/resumeStore'

const reset = () => {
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
}

describe('Skills/Languages/Projects', () => {
  beforeEach(reset)

  it('skills: add via Enter/comma becomes badges in the input container', async () => {
    const user = userEvent.setup()
    render(<SkillsSection />)
    // empty state
    expect(screen.getByText(/Add skills by category/)).toBeInTheDocument()
    // add a category group (General)
    await user.click(screen.getByRole('button', { name: 'Add category' }))
    const addInput = screen.getByLabelText('Skills')
    await user.click(addInput)
    await user.keyboard('Spring Boot, React[Enter]')
    const skills = useResumeStore.getState().data.skills
    // 1 placeholder (empty name) + 2 named
    expect(skills).toHaveLength(3)
    expect(skills.filter((s) => s.name).map((s) => s.name)).toEqual(['Spring Boot', 'React'])
    expect(skills.every((s) => s.category === 'General')).toBe(true)
    // badges visible inside the input container
    expect(screen.getByText('Spring Boot')).toBeInTheDocument()
    expect(screen.getByText('React')).toBeInTheDocument()
  })

  it('skills: category combobox suggests curated options', async () => {
    const user = userEvent.setup()
    render(<SkillsSection />)
    await user.click(screen.getByRole('button', { name: 'Add category' }))
    const categoryInput = screen.getByLabelText('Category')
    await user.click(categoryInput)
    await user.keyboard('{Control>}a{/Control}')
    await user.keyboard('Frame')
    expect(await screen.findByText('Frameworks')).toBeInTheDocument()
  })

  it('skills: rename category commits on Enter', async () => {
    const user = userEvent.setup()
    render(<SkillsSection />)
    await user.click(screen.getByRole('button', { name: 'Add category' }))
    await user.click(screen.getByLabelText('Skills'))
    await user.keyboard('React[Enter]')
    const categoryInput = screen.getByLabelText('Category')
    await user.click(categoryInput)
    await user.keyboard('{Control>}a{/Control}')
    await user.keyboard('Frameworks[Enter]')
    const skills = useResumeStore.getState().data.skills
    expect(skills.filter((s) => s.name).every((s) => s.category === 'Frameworks')).toBe(true)
  })

  it('skills: category is optional (can be cleared)', async () => {
    const user = userEvent.setup()
    render(<SkillsSection />)
    await user.click(screen.getByRole('button', { name: 'Add category' }))
    await user.click(screen.getByLabelText('Skills'))
    await user.keyboard('React[Enter]')
    const categoryInput = screen.getByLabelText('Category')
    await user.click(categoryInput)
    await user.keyboard('{Control>}a{/Control}')
    await user.keyboard('{Backspace}[Enter]')
    const skills = useResumeStore.getState().data.skills
    expect(skills.filter((s) => s.name).every((s) => s.category === '')).toBe(true)
  })

  it('languages add', async () => {
    const user = userEvent.setup()
    render(<LanguagesSection />)
    await user.click(screen.getByRole('button', { name: 'Add language' }))
    const lang = screen.getByLabelText('Language')
    await user.type(lang, 'English')
    expect(useResumeStore.getState().data.languages[0].name).toBe('English')
  })

  it('projects add', async () => {
    const user = userEvent.setup()
    render(<ProjectsSection />)
    await user.click(screen.getByRole('button', { name: 'Add project' }))
    const name = screen.getByLabelText('Name')
    await user.type(name, 'My Project')
    expect(useResumeStore.getState().data.projects[0].name).toBe('My Project')
  })
})
