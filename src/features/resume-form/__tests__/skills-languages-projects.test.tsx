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
        showMadeWithPureCV: false,
      },
    },
  })
}

describe('Skills/Languages/Projects', () => {
  beforeEach(reset)

  it('skills add and level changes with aria-valuenow', async () => {
    const user = userEvent.setup()
    render(<SkillsSection />)
    await user.click(screen.getByRole('button', { name: 'Add skill' }))
    expect(useResumeStore.getState().data.skills).toHaveLength(1)
    const skillInput = screen.getByLabelText('Skill')
    await user.type(skillInput, 'SEO')
    expect(useResumeStore.getState().data.skills[0].name).toBe('SEO')
    const slider = screen.getByRole('slider') as HTMLInputElement
    expect(slider).toHaveAttribute('aria-valuenow', '3')
    await user.click(screen.getByRole('button', { name: 'Add skill' }))
    expect(useResumeStore.getState().data.skills).toHaveLength(2)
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
