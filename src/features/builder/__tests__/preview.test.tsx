import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, beforeEach } from 'vitest'

import { Builder } from '../Builder'
import { useResumeStore } from '../../../stores/resumeStore'
import { useUiStore } from '../../../stores/uiStore'

describe('PreviewPane orchestrator', () => {
  beforeEach(() => {
    useResumeStore.setState({
      data: {
        personalInfo: {
          name: 'Alex',
          title: 'Eng',
          email: '',
          phone: '',
          location: '',
          website: '',
        },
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
    useUiStore.setState({ templateId: 'ats-clean', previewTab: 'form', isDark: false })
  })

  it('renders preview and updates as form is typed', async () => {
    const user = userEvent.setup()
    render(<Builder />)
    // preview should show name (rendered in the measure pass + the page frame)
    expect(await screen.findAllByText('Alex')).not.toHaveLength(0)
    const nameInput = screen.getByLabelText('Full name')
    await user.clear(nameInput)
    await user.type(nameInput, 'Jordan')
    // preview should update — should find Jordan quickly
    expect(await screen.findAllByText('Jordan')).not.toHaveLength(0)
  })

  it('shows empty state when no content', async () => {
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
    render(<Builder />)
    expect(screen.getByText(/Your preview will appear here/)).toBeInTheDocument()
  })
})
