import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { ProjectsSection } from '../projects-section'
import { useResumeStore } from '../../../stores/resumeStore'
import type { ResumeData } from '../../../types/resume'
import { generateProjectDescription, GroqError } from '../../../services/ai/groqClient'

vi.mock('../../../services/ai/groqClient', () => {
  class GroqError extends Error {
    code: string

    constructor(code: string, message: string) {
      super(message)
      this.name = 'GroqError'
      this.code = code
    }
  }
  return {
    generateSummary: vi.fn(),
    generateAchievements: vi.fn(),
    generateEducationAchievements: vi.fn(),
    generateProjectDescription: vi.fn(),
    GroqError,
  }
})

const mockedGenerate = vi.mocked(generateProjectDescription)

function emptyData(): ResumeData {
  return {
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
  }
}

describe('ProjectsSection AI', () => {
  beforeEach(() => {
    mockedGenerate.mockReset()
    useResumeStore.setState({ data: emptyData() })
  })

  it('shows "Generate with AI" when the description is empty and "Polish with AI" once it has content', async () => {
    const user = userEvent.setup()
    act(() => {
      useResumeStore.getState().addProject()
    })
    render(<ProjectsSection />)

    expect(screen.getByRole('button', { name: /Generate with AI/ })).toBeInTheDocument()

    await user.type(screen.getByLabelText('Project description'), 'Rough notes here')
    expect(screen.getByRole('button', { name: /Polish with AI/ })).toBeInTheDocument()
  })

  it('writes the paragraph description to the project only on Accept', async () => {
    mockedGenerate.mockResolvedValue('Built an analytics dashboard in React.')
    const user = userEvent.setup()
    act(() => {
      useResumeStore.getState().addProject()
    })
    render(<ProjectsSection />)

    await user.click(screen.getByRole('button', { name: /Generate with AI/ }))
    expect(await screen.findByText('AI suggestion')).toBeInTheDocument()
    expect(useResumeStore.getState().data.projects[0].description).toBe('')

    await user.click(screen.getByRole('button', { name: 'Accept' }))
    expect(useResumeStore.getState().data.projects[0].description).toBe(
      'Built an analytics dashboard in React.',
    )
  })

  it('Discard leaves the existing description untouched', async () => {
    act(() => {
      useResumeStore.getState().addProject()
      useResumeStore.getState().updateProject(useResumeStore.getState().data.projects[0].id, {
        description: 'My rough description',
      })
    })
    mockedGenerate.mockResolvedValue('Replacement paragraph')
    const user = userEvent.setup()
    render(<ProjectsSection />)

    await user.click(screen.getByRole('button', { name: /Polish with AI/ }))
    expect(await screen.findByText('AI suggestion')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Discard' }))
    expect(useResumeStore.getState().data.projects[0].description).toBe('My rough description')
  })

  it('hints to add skills or experience when there is no supporting context', () => {
    act(() => {
      useResumeStore.getState().addProject()
    })
    const { rerender } = render(<ProjectsSection />)
    expect(screen.getByText(/Add some skills or experience first/)).toBeInTheDocument()

    act(() => {
      useResumeStore.getState().addSkill('React', 'Frameworks')
    })
    rerender(<ProjectsSection />)
    expect(screen.queryByText(/Add some skills or experience first/)).not.toBeInTheDocument()
  })

  it('surfaces a clear, actionable error instead of failing silently', async () => {
    mockedGenerate.mockRejectedValue(
      new GroqError(
        'NETWORK',
        "Couldn't reach Groq. Check your internet connection and try again.",
      ),
    )
    const user = userEvent.setup()
    act(() => {
      useResumeStore.getState().addProject()
    })
    render(<ProjectsSection />)

    await user.click(screen.getByRole('button', { name: /Generate with AI/ }))

    expect(await screen.findByRole('alert')).toHaveTextContent("Couldn't reach Groq")
  })
})
