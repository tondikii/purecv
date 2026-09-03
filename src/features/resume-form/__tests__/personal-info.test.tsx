import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, beforeEach } from 'vitest'

import { PersonalInfoSection } from '../personal-info-section'
import { useResumeStore } from '../../../stores/resumeStore'

describe('PersonalInfoSection', () => {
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
    render(<PersonalInfoSection />)
    const nameInput = screen.getByLabelText('Full name')
    await user.type(nameInput, 'Alex')
    expect(useResumeStore.getState().data.personalInfo.name).toBe('Alex')
  })

  it('shows email error for invalid email', async () => {
    const user = userEvent.setup()
    render(<PersonalInfoSection />)
    const emailInput = screen.getByLabelText('Email')
    await user.type(emailInput, 'not-an-email')
    expect(await screen.findByText(/That email doesn't look right/)).toBeInTheDocument()
    expect(emailInput).toHaveAttribute('aria-invalid', 'true')
  })

  it('Location combobox suggests curated master data', async () => {
    const user = userEvent.setup()
    render(<PersonalInfoSection />)
    await user.type(screen.getByLabelText('Location'), 'Toro')
    expect(await screen.findByText('Toronto, Canada')).toBeInTheDocument()
  })

  it('has accessible labels', () => {
    render(<PersonalInfoSection />)
    expect(screen.getByLabelText('Full name')).toBeInTheDocument()
    expect(screen.getByLabelText('Job title')).toBeInTheDocument()
    expect(screen.getByLabelText('Email')).toBeInTheDocument()
  })
})
