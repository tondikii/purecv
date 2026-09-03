import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, beforeEach } from 'vitest'

import { FooterToggle } from '../FooterToggle'
import { useResumeStore } from '../../../stores/resumeStore'

describe('FooterToggle', () => {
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

  it('defaults off and toggles', async () => {
    const user = userEvent.setup()
    render(<FooterToggle />)
    const checkbox = screen.getByRole('checkbox') as HTMLInputElement
    expect(checkbox.checked).toBe(false)
    await user.click(checkbox)
    expect(useResumeStore.getState().data.meta.showMadeWithProsume).toBe(true)
    expect(checkbox.checked).toBe(true)
    await user.click(checkbox)
    expect(useResumeStore.getState().data.meta.showMadeWithProsume).toBe(false)
  })
})
