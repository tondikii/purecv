import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { ExperienceSection } from '../experience-section'
import { useResumeStore } from '../../../stores/resumeStore'
import type { ResumeData } from '../../../types/resume'
import { generateAchievements, GroqError } from '../../../services/ai/groqClient'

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
    GroqError,
  }
})

const mockedGenerateAchievements = vi.mocked(generateAchievements)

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

describe('ExperienceSection AI', () => {
  beforeEach(() => {
    mockedGenerateAchievements.mockReset()
    useResumeStore.setState({ data: emptyData() })
  })

  it('shows "Generate with AI" when the entry has no bullets and "Polish with AI" once it does', async () => {
    const user = userEvent.setup()
    act(() => {
      useResumeStore.getState().addExperience()
    })
    render(<ExperienceSection />)

    expect(screen.getByRole('button', { name: /Generate with AI/ })).toBeInTheDocument()

    const bullet = screen.getByLabelText('Achievement 1')
    await user.type(bullet, 'Did something useful')
    expect(screen.getByRole('button', { name: /Polish with AI/ })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Generate with AI/ })).not.toBeInTheDocument()
  })

  it('disables the AI button and bullet editors while generating', async () => {
    mockedGenerateAchievements.mockReturnValue(new Promise(() => {}))
    const user = userEvent.setup()
    act(() => {
      useResumeStore.getState().addExperience()
    })
    render(<ExperienceSection />)

    await user.click(screen.getByRole('button', { name: /Generate with AI/ }))

    expect(screen.getByRole('button', { name: /Generating/ })).toBeDisabled()
    expect(screen.getByLabelText('Achievement 1')).toBeDisabled()
  })

  it('only writes to that entry when Accept is clicked', async () => {
    mockedGenerateAchievements.mockResolvedValue(['One', 'Two', 'Three'])
    const user = userEvent.setup()
    act(() => {
      useResumeStore.getState().addExperience()
    })
    render(<ExperienceSection />)

    await user.click(screen.getByRole('button', { name: /Generate with AI/ }))
    expect(await screen.findByText('AI suggestion')).toBeInTheDocument()
    expect(useResumeStore.getState().data.experience[0].bullets).toEqual([''])

    await user.click(screen.getByRole('button', { name: 'Accept' }))
    expect(useResumeStore.getState().data.experience[0].bullets).toEqual(['One', 'Two', 'Three'])
    await waitFor(() => expect(screen.queryByText('AI suggestion')).not.toBeInTheDocument())
  })

  it('Discard leaves the existing bullets untouched', async () => {
    act(() => {
      useResumeStore.getState().addExperience()
      useResumeStore.getState().updateExperience(useResumeStore.getState().data.experience[0].id, {
        bullets: ['My rough note'],
      })
    })
    mockedGenerateAchievements.mockResolvedValue(['Replacement bullet'])
    const user = userEvent.setup()
    render(<ExperienceSection />)

    await user.click(screen.getByRole('button', { name: /Polish with AI/ }))
    expect(await screen.findByText('AI suggestion')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Discard' }))
    expect(useResumeStore.getState().data.experience[0].bullets).toEqual(['My rough note'])
    await waitFor(() => expect(screen.queryByText('AI suggestion')).not.toBeInTheDocument())
  })

  it('keeps AI state isolated per experience entry', async () => {
    const user = userEvent.setup()
    act(() => {
      useResumeStore.getState().addExperience()
      useResumeStore.getState().addExperience()
    })
    render(<ExperienceSection />)

    const achievements = screen.getAllByLabelText('Achievement 1')
    expect(achievements).toHaveLength(2)
    await user.type(achievements[0], 'First entry note')

    // Only the first entry has a draft → exactly one Polish button
    expect(screen.getAllByRole('button', { name: /Polish with AI/ })).toHaveLength(1)
    expect(screen.getAllByRole('button', { name: /Generate with AI/ })).toHaveLength(1)

    mockedGenerateAchievements.mockResolvedValue(['AI bullet'])
    await user.click(screen.getByRole('button', { name: /Polish with AI/ }))
    expect(await screen.findByText('AI suggestion')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Accept' }))
    expect(useResumeStore.getState().data.experience[0].bullets).toEqual(['AI bullet'])
    expect(useResumeStore.getState().data.experience[1].bullets).toEqual([''])
  })

  it('hints to add skills or projects when there is no supporting context', () => {
    act(() => {
      useResumeStore.getState().addExperience()
    })
    const { rerender } = render(<ExperienceSection />)
    expect(screen.getByText(/Add some skills or projects first/)).toBeInTheDocument()

    act(() => {
      useResumeStore.getState().addSkill('React', 'Frameworks')
    })
    rerender(<ExperienceSection />)
    expect(screen.queryByText(/Add some skills or projects first/)).not.toBeInTheDocument()
  })

  it('surfaces a clear, actionable error instead of failing silently', async () => {
    mockedGenerateAchievements.mockRejectedValue(
      new GroqError(
        'NETWORK',
        "Couldn't reach Groq. Check your internet connection and try again.",
      ),
    )
    const user = userEvent.setup()
    act(() => {
      useResumeStore.getState().addExperience()
    })
    render(<ExperienceSection />)

    await user.click(screen.getByRole('button', { name: /Generate with AI/ }))

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent("Couldn't reach Groq")
  })
})
