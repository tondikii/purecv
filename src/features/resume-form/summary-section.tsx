import { useCallback } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Info, LoaderCircle, Sparkles } from 'lucide-react'

import { useResumeStore } from '../../stores/resumeStore'
import { Section } from '../../components/ui/section'
import { AutoGrowTextarea } from '../../components/ui/auto-grow-textarea'
import { Button } from '../../components/ui/button'
import { useAiAssist } from '../../hooks/useAiAssist'
import { buildResumeContext, hasSupportingResumeData } from '../../services/ai/buildResumeContext'

export function SummarySection() {
  const data = useResumeStore((s) => s.data)
  const summary = data.summary
  const setSummary = useResumeStore((s) => s.setSummary)

  const hasSupporting = hasSupportingResumeData(data)
  const buildContext = useCallback(() => buildResumeContext(data), [data])
  const { status, result, error, run, reset } = useAiAssist('summary', buildContext, {
    getDraft: () => summary,
  })

  const loading = status === 'loading'
  const hasContent = summary.trim().length > 0
  const suggestion = status === 'success' && typeof result === 'string' ? result : null
  const label = hasContent ? '✨ Polish with AI' : '✨ Generate with AI'

  const handleRun = () => {
    void run(hasContent ? 'polish' : 'generate')
  }

  const handleAccept = () => {
    if (suggestion) setSummary(suggestion)
    reset()
  }

  return (
    <Section title="Summary">
      <AutoGrowTextarea
        aria-label="Professional summary"
        placeholder="A short intro that says who you are and what you've done — keep it to 2-3 lines."
        value={summary}
        onChange={(e) => setSummary(e.target.value)}
        minRows={2}
        disabled={loading}
      />

      <div className="mt-2 flex items-start justify-between gap-2">
        <p className="flex items-start gap-1.5 text-[11px] leading-snug text-neutral-500">
          <Info className="mt-0.5 h-3 w-3 shrink-0" aria-hidden />
          Let AI write your summary using the skills, experience, education, and projects you've
          already added — no need to start from a blank page.
        </p>
        <Button
          variant="secondary"
          size="sm"
          onClick={handleRun}
          disabled={loading}
          className="shrink-0"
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

      {!hasSupporting && (
        <p className="mt-1 flex items-start gap-1.5 text-[11px] leading-snug text-amber-700">
          <Info className="mt-0.5 h-3 w-3 shrink-0" aria-hidden />
          Fill in your experience or skills first for a more accurate summary.
        </p>
      )}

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
            <p className="whitespace-pre-wrap text-[12px] leading-relaxed text-neutral-800">
              {suggestion}
            </p>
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
    </Section>
  )
}
