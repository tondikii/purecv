import { act, renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { useAiAssist } from '../useAiAssist'
import { generateAchievements, generateSummary, GroqError } from '../../services/ai/groqClient'

vi.mock('../../services/ai/groqClient', () => {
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

const mockedGenerateSummary = vi.mocked(generateSummary)
const mockedGenerateAchievements = vi.mocked(generateAchievements)

describe('useAiAssist', () => {
  beforeEach(() => {
    mockedGenerateSummary.mockReset()
    mockedGenerateAchievements.mockReset()
  })

  it('starts idle with no result or error', () => {
    const { result } = renderHook(() => useAiAssist('summary', () => ({})))
    expect(result.current.status).toBe('idle')
    expect(result.current.result).toBeNull()
    expect(result.current.error).toBeNull()
  })

  it('runs a summary generate through idle → loading → success', async () => {
    mockedGenerateSummary.mockResolvedValue('A solid summary')
    const { result } = renderHook(() => useAiAssist('summary', () => ({})))

    let runPromise: Promise<void> | undefined
    act(() => {
      runPromise = result.current.run('generate')
    })
    expect(result.current.status).toBe('loading')

    await act(async () => {
      await runPromise
    })

    expect(result.current.status).toBe('success')
    expect(result.current.result).toBe('A solid summary')
  })

  it('passes the draft through to generateSummary in polish mode', async () => {
    mockedGenerateSummary.mockResolvedValue('Polished')
    const getDraft = vi.fn(() => 'My draft summary')
    const { result } = renderHook(() => useAiAssist('summary', () => ({}), { getDraft }))

    await act(async () => {
      await result.current.run('polish')
    })

    expect(mockedGenerateSummary).toHaveBeenCalledWith({}, 'polish', 'My draft summary')
  })

  it('stores achievements as a string array for the achievements kind', async () => {
    mockedGenerateAchievements.mockResolvedValue(['One', 'Two'])
    const { result } = renderHook(() => useAiAssist('achievements', () => ({})))

    await act(async () => {
      await result.current.run('generate')
    })

    expect(result.current.status).toBe('success')
    expect(result.current.result).toEqual(['One', 'Two'])
  })

  it('surfaces a GroqError message and clears the result on error', async () => {
    mockedGenerateSummary.mockRejectedValueOnce(new GroqError('RATE_LIMIT', 'Busy right now'))
    const { result } = renderHook(() => useAiAssist('summary', () => ({})))

    await act(async () => {
      await result.current.run('generate')
    })

    expect(result.current.status).toBe('error')
    expect(result.current.error).toBe('Busy right now')
    expect(result.current.result).toBeNull()
  })

  it('falls back to a generic message for unexpected errors', async () => {
    mockedGenerateSummary.mockRejectedValueOnce(new Error('boom'))
    const { result } = renderHook(() => useAiAssist('summary', () => ({})))

    await act(async () => {
      await result.current.run('generate')
    })

    expect(result.current.status).toBe('error')
    expect(result.current.error).toContain('Something went wrong')
  })

  it('reset clears status, result, and error', async () => {
    mockedGenerateSummary.mockResolvedValue('Done')
    const { result } = renderHook(() => useAiAssist('summary', () => ({})))

    await act(async () => {
      await result.current.run('generate')
    })
    expect(result.current.status).toBe('success')

    act(() => {
      result.current.reset()
    })
    expect(result.current.status).toBe('idle')
    expect(result.current.result).toBeNull()
    expect(result.current.error).toBeNull()
  })

  it('re-reads the latest draft on each run', async () => {
    mockedGenerateSummary.mockResolvedValue('Done')
    let draft = 'first draft'
    const { result, rerender } = renderHook(() =>
      useAiAssist('summary', () => ({}), { getDraft: () => draft }),
    )

    await act(async () => {
      await result.current.run('generate')
    })
    expect(mockedGenerateSummary).toHaveBeenLastCalledWith({}, 'generate', 'first draft')

    draft = 'second draft'
    rerender()
    await act(async () => {
      await result.current.run('polish')
    })
    expect(mockedGenerateSummary).toHaveBeenLastCalledWith({}, 'polish', 'second draft')
  })
})
