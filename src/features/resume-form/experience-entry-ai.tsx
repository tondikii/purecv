import { useCallback } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Info, LoaderCircle, Plus, Sparkles, Trash2 } from 'lucide-react'

import { AutoGrowTextarea } from '../../components/ui/auto-grow-textarea'
import { Button } from '../../components/ui/button'
import { useAiAssist } from '../../hooks/useAiAssist'
import { buildResumeContext, hasSkillsOrProjects } from '../../services/ai/buildResumeContext'
import { useResumeStore } from '../../stores/resumeStore'

type ExperienceEntryAiProps = {
  experienceId: string
}

export function ExperienceEntryAi({ experienceId }: ExperienceEntryAiProps) {
  const data = useResumeStore((s) => s.data)
  const updateExperience = useResumeStore((s) => s.updateExperience)
  const addBullet = useResumeStore((s) => s.addBullet)
  const updateBullet = useResumeStore((s) => s.updateBullet)
  const removeBullet = useResumeStore((s) => s.removeBullet)

  const entry = data.experience.find((e) => e.id === experienceId)
  const hasSupporting = hasSkillsOrProjects(data)
  const buildContext = useCallback(
    () => buildResumeContext(data, { forExperienceId: experienceId }),
    [data, experienceId],
  )
  const { status, result, error, run, reset } = useAiAssist('achievements', buildContext)

  const loading = status === 'loading'
  const hasDraft = entry?.bullets.some((b) => b.trim().length > 0) ?? false
  const suggestion = status === 'success' && Array.isArray(result) ? result : null
  const label = hasDraft ? '✨ Polish with AI' : '✨ Generate with AI'

  if (!entry) return null

  const handleRun = () => {
    void run(hasDraft ? 'polish' : 'generate')
  }

  const handleAccept = () => {
    if (suggestion) updateExperience(experienceId, { bullets: suggestion })
    reset()
  }

  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <p className="text-xs font-medium text-neutral-900">Achievements</p>
        <div className="flex items-center gap-2">
          <span className="text-[11px] text-neutral-400">
            {entry.bullets.length} {entry.bullets.length === 1 ? 'item' : 'items'}
          </span>
          <Button
            variant="secondary"
            size="sm"
            onClick={handleRun}
            disabled={loading}
            aria-busy={loading}
          >
            {loading ? (
              <>
                <LoaderCircle className="mr-1 h-3 w-3 animate-spin" aria-hidden />
                Generating…
              </>
            ) : (
              label
            )}
          </Button>
        </div>
      </div>

      <p className="mb-1.5 flex items-start gap-1.5 text-[11px] leading-snug text-neutral-500">
        <Info className="mt-0.5 h-3 w-3 shrink-0" aria-hidden />
        Let AI turn your notes into strong, achievement-focused bullet points, using your skills and
        projects for extra context recruiters look for.
      </p>
      {!hasSupporting && (
        <p className="mb-1.5 flex items-start gap-1.5 text-[11px] leading-snug text-amber-700">
          <Info className="mt-0.5 h-3 w-3 shrink-0" aria-hidden />
          Add some skills or projects first — the AI uses them to make your bullet points stronger
          and more specific.
        </p>
      )}

      <div className="space-y-1.5">
        <AnimatePresence initial={false}>
          {entry.bullets.map((bullet, idx) => (
            <motion.div
              key={idx}
              layout
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 8 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="group relative w-full"
            >
              <AutoGrowTextarea
                aria-label={`Achievement ${idx + 1}`}
                id={`exp-${entry.id}-bullet-${idx}`}
                value={bullet}
                onChange={(e) => updateBullet(entry.id, idx, e.target.value)}
                onEnter={() => {
                  addBullet(entry.id)
                  requestAnimationFrame(() => {
                    document.getElementById(`exp-${entry.id}-bullet-${idx + 1}`)?.focus()
                  })
                }}
                placeholder="Grew newsletter open rate by 22%"
                inputClassName="pr-8"
                disabled={loading}
              />
              <button
                type="button"
                onClick={() => removeBullet(entry.id, idx)}
                aria-label={`Remove achievement ${idx + 1}`}
                className="absolute right-1 top-1 flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-sm text-neutral-300 opacity-0 transition-all hover:bg-red-50 hover:text-red-700 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 group-hover:opacity-100"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      <Button
        variant="secondary"
        size="sm"
        className="mt-2"
        onClick={() => addBullet(entry.id)}
        disabled={loading}
      >
        <Plus className="mr-1 h-3 w-3" />
        Add achievement
      </Button>

      <AnimatePresence initial={false}>
        {suggestion && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="mt-2 rounded-sm border border-violet-200 bg-violet-50 p-2.5"
          >
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <p className="flex items-center gap-1.5 text-[11px] font-semibold text-violet-800">
                <Sparkles className="h-3 w-3" aria-hidden />
                AI suggestion
              </p>
              <div className="flex gap-1.5">
                <Button size="sm" onClick={handleAccept}>
                  Accept
                </Button>
                <Button size="sm" variant="secondary" onClick={reset}>
                  Discard
                </Button>
              </div>
            </div>
            <ul className="list-disc space-y-1 pl-4 text-[12px] leading-relaxed text-neutral-800">
              {suggestion.map((b, i) => (
                <li key={i}>{b}</li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>

      {error && (
        <p
          role="alert"
          className="mt-2 flex items-start gap-1.5 text-[11px] leading-snug text-red-700"
        >
          <Info className="mt-0.5 h-3 w-3 shrink-0" aria-hidden />
          {error}
        </p>
      )}
    </div>
  )
}
