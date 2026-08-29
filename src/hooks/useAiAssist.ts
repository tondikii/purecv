import { useCallback, useRef, useState } from 'react'

import type { AiResumeContext } from '../services/ai/buildResumeContext'
import type { AiMode } from '../services/ai/groqClient'
import {
  generateAchievements,
  generateEducationAchievements,
  generateProjectDescription,
  generateSummary,
  GroqError,
} from '../services/ai/groqClient'

export type AiAssistKind =
  'summary' | 'achievements' | 'education-achievements' | 'project-description'

export type AiAssistState = {
  status: 'idle' | 'loading' | 'success' | 'error'
  /** string for summary/project description, string[] for achievements — narrowed by `kind` in the caller. */
  result: string | string[] | null
  error: string | null
  run: (mode: AiMode) => Promise<void>
  reset: () => void
}

type UseAiAssistOptions = {
  /** Returns the existing draft summary to polish (summary kind only). Read at run time. */
  getDraft?: () => string
}

/**
 * Shared AI-assist state wrapper around groqClient so SummarySection and
 * ExperienceSection get identical loading/error/result UX without importing
 * the Groq client themselves.
 */
export function useAiAssist(
  kind: AiAssistKind,
  buildContext: () => AiResumeContext,
  options?: UseAiAssistOptions,
): AiAssistState {
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [result, setResult] = useState<string | string[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  // Keep the latest callbacks in refs so `run` stays referentially stable.
  const buildContextRef = useRef(buildContext)
  buildContextRef.current = buildContext
  const getDraftRef = useRef(options?.getDraft)
  getDraftRef.current = options?.getDraft

  const run = useCallback(
    async (mode: AiMode) => {
      setStatus('loading')
      setError(null)
      setResult(null)
      try {
        const context = buildContextRef.current()
        if (kind === 'summary') {
          const summary = await generateSummary(context, mode, getDraftRef.current?.())
          setResult(summary)
        } else if (kind === 'education-achievements') {
          const bullets = await generateEducationAchievements(context, mode)
          setResult(bullets)
        } else if (kind === 'project-description') {
          const description = await generateProjectDescription(context, mode)
          setResult(description)
        } else {
          const bullets = await generateAchievements(context, mode)
          setResult(bullets)
        }
        setStatus('success')
      } catch (err) {
        setStatus('error')
        setError(
          err instanceof GroqError
            ? err.message
            : 'Something went wrong while talking to the AI. Please try again.',
        )
      }
    },
    [kind],
  )

  const reset = useCallback(() => {
    setStatus('idle')
    setResult(null)
    setError(null)
  }, [])

  return { status, result, error, run, reset }
}
