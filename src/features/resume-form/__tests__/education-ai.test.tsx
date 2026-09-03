import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { EducationSection } from '../education-section'
import { useResumeStore } from '../../../stores/resumeStore'
import type { ResumeData } from '../../../types/resume'
import { generateEducationAchievements, GroqError } from '../../../services/ai/groqClient'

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

const mockedGenerate = vi.mocked(generateEducationAchievements)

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

describe('EducationSection AI', () => {
  beforeEach(() => {
    mockedGenerate.mockReset()
    useResumeStore.setState({ data: emptyData() })
  })

  it('shows "Generate with AI" when the entry has no bullets and "Polish with AI" once it does', async () => {
    const user = userEvent.setup()
    act(() => {
      useResumeStore.getState().addEducation()
    })
    render(<EducationSection />)

    expect(screen.getByRole('button', { name: /Generate with AI/ })).toBeInTheDocument()

    await user.type(screen.getByLabelText('Achievement 1'), 'Capstone on ML')
    expect(screen.getByRole('button', { name: /Polish with AI/ })).toBeInTheDocument()
  })

  it('only writes to that entry when Accept is clicked', async () => {
    mockedGenerate.mockResolvedValue(['One', 'Two'])
    const user = userEvent.setup()
    act(() => {
      useResumeStore.getState().addEducation()
    })
    render(<EducationSection />)

    await user.click(screen.getByRole('button', { name: /Generate with AI/ }))
    expect(await screen.findByText('AI suggestion')).toBeInTheDocument()
    expect(useResumeStore.getState().data.education[0].bullets).toEqual([''])

    await user.click(screen.getByRole('button', { name: 'Accept' }))
    expect(useResumeStore.getState().data.education[0].bullets).toEqual(['One', 'Two'])
  })

  it('Discard leaves the existing bullets untouched', async () => {
    act(() => {
      useResumeStore.getState().addEducation()
      useResumeStore.getState().updateEducation(useResumeStore.getState().data.education[0].id, {
        bullets: ['My rough note'],
      })
    })
    mockedGenerate.mockResolvedValue(['Replacement'])
    const user = userEvent.setup()
    render(<EducationSection />)

    await user.click(screen.getByRole('button', { name: /Polish with AI/ }))
    expect(await screen.findByText('AI suggestion')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Discard' }))
    expect(useResumeStore.getState().data.education[0].bullets).toEqual(['My rough note'])
  })

  it('hints to add skills or projects when there is no supporting context', () => {
    act(() => {
      useResumeStore.getState().addEducation()
    })
    const { rerender } = render(<EducationSection />)
    expect(screen.getByText(/Add some skills or projects first/)).toBeInTheDocument()

    act(() => {
      useResumeStore.getState().addSkill('React', 'Frameworks')
    })
    rerender(<EducationSection />)
    expect(screen.queryByText(/Add some skills or projects first/)).not.toBeInTheDocument()
  })

  it('surfaces a clear, actionable error instead of failing silently', async () => {
    mockedGenerate.mockRejectedValue(
      new GroqError(
        'RATE_LIMIT',
        "Groq's free tier is busy right now — give it a moment and try again.",
      ),
    )
    const user = userEvent.setup()
    act(() => {
      useResumeStore.getState().addEducation()
    })
    render(<EducationSection />)

    await user.click(screen.getByRole('button', { name: /Generate with AI/ }))

    expect(await screen.findByRole('alert')).toHaveTextContent("Groq's free tier is busy")
  })
})
