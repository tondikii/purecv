import { useCallback } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Info, LoaderCircle, Sparkles } from 'lucide-react'

import { AutoGrowTextarea } from '../../components/ui/auto-grow-textarea'
import { Button } from '../../components/ui/button'
import { Input } from '../../components/ui/input'
import { useAiAssist } from '../../hooks/useAiAssist'
import { buildResumeContext, hasSkillsOrExperience } from '../../services/ai/buildResumeContext'
import { useResumeStore } from '../../stores/resumeStore'

type ProjectEntryAiProps = {
  projectId: string
}

export function ProjectEntryAi({ projectId }: ProjectEntryAiProps) {
  const data = useResumeStore((s) => s.data)
  const updateProject = useResumeStore((s) => s.updateProject)

  const entry = data.projects.find((p) => p.id === projectId)
  const hasSupporting = hasSkillsOrExperience(data)
  const buildContext = useCallback(
    () => buildResumeContext(data, { forProjectId: projectId }),
    [data, projectId],
  )
  const { status, result, error, run, reset } = useAiAssist('project-description', buildContext)

  const loading = status === 'loading'
  const hasDraft = (entry?.description.trim().length ?? 0) > 0
  const suggestion = status === 'success' && typeof result === 'string' ? result : null
  const label = hasDraft ? '✨ Polish with AI' : '✨ Generate with AI'

  if (!entry) return null

  const handleRun = () => {
    void run(hasDraft ? 'polish' : 'generate')
  }

  const handleAccept = () => {
    if (suggestion) updateProject(projectId, { description: suggestion })
    reset()
  }

  return (
    <div className="grid gap-2">
      <Input
        label="Name"
        value={entry.name}
        onChange={(e) => updateProject(entry.id, { name: e.target.value })}
        placeholder="Analytics 2.0 Launch Hub"
        disabled={loading}
      />
      <Input
        label="Link"
        value={entry.link}
        onChange={(e) => updateProject(entry.id, { link: e.target.value })}
        placeholder="https://example.com"
        type="url"
        disabled={loading}
      />

      <div>
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <p className="text-xs font-medium text-neutral-900">Description</p>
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

        <p className="mb-1.5 flex items-start gap-1.5 text-[11px] leading-snug text-neutral-500">
          <Info className="mt-0.5 h-3 w-3 shrink-0" aria-hidden />
          Let AI help you describe this project clearly, using your skills and tech stack for extra
          context.
        </p>
        {!hasSupporting && (
          <p className="mb-1.5 flex items-start gap-1.5 text-[11px] leading-snug text-amber-700">
            <Info className="mt-0.5 h-3 w-3 shrink-0" aria-hidden />
            Add some skills or experience first — the AI uses them to describe your project with the
            right tech context.
          </p>
        )}

        <AutoGrowTextarea
          aria-label="Project description"
          value={entry.description}
          onChange={(e) => updateProject(entry.id, { description: e.target.value })}
          placeholder="Single page that kept sales, support and product on same story."
          minRows={2}
          disabled={loading}
        />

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
      </div>
    </div>
  )
}
