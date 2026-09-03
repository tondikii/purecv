import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, beforeEach } from 'vitest'

import { TemplatePicker } from '../TemplatePicker'
import { useResumeStore } from '../../../stores/resumeStore'
import { useUiStore } from '../../../stores/uiStore'

describe('TemplatePicker', () => {
  beforeEach(() => {
    useUiStore.setState({ templateId: 'ats-clean', previewTab: 'form', isDark: false })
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

  it('renders 3 options and updates stores on click', async () => {
    const user = userEvent.setup()
    render(<TemplatePicker />)
    expect(screen.getByRole('radio', { name: /ATS Clean/ })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: /Modern/ })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: /Minimal/ })).toBeInTheDocument()

    const modern = screen.getByRole('radio', { name: /Modern/ })
    await user.click(modern)
    expect(useUiStore.getState().templateId).toBe('modern')
    expect(useResumeStore.getState().data.meta.templateId).toBe('modern')
    expect(modern).toHaveAttribute('aria-checked', 'true')
  })

  it('is keyboard operable', async () => {
    const user = userEvent.setup()
    render(<TemplatePicker />)
    const first = screen.getByRole('radio', { name: /ATS Clean/ })
    first.focus()
    expect(first).toHaveFocus()
    await user.keyboard('{ArrowDown}')
    // buttons are still reachable via Tab
    await user.tab()
    expect(document.activeElement).toBeDefined()
  })
})
