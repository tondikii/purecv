import { Check } from 'lucide-react'

import { useUiStore } from '../../stores/uiStore'
import { useResumeStore } from '../../stores/resumeStore'
import type { TemplateId } from '../../types/resume'

const OPTIONS: Array<{ id: TemplateId; label: string; short: string }> = [
  { id: 'ats-clean', label: 'ATS Clean — single column, parser-safe', short: 'ATS' },
  { id: 'minimal', label: 'Minimal — monochrome typography', short: 'Minimal' },
  { id: 'modern', label: 'Modern — accent header + skill bars', short: 'Modern' },
]

/**
 * Compact horizontal segmented control for the navbar. Shows short labels on
 * all breakpoints and the full description as an accessible label + tooltip.
 */
export function TemplatePickerSegmented() {
  const templateId = useUiStore((s) => s.templateId)
  const setTemplateId = useUiStore((s) => s.setTemplateId)

  const handleSelect = (id: TemplateId) => {
    setTemplateId(id)
    const current = useResumeStore.getState().data
    useResumeStore.getState().setData({ ...current, meta: { ...current.meta, templateId: id } })
  }

  return (
    <div
      role="radiogroup"
      aria-label="Template"
      className="flex h-9 items-center rounded-lg border border-neutral-200 bg-neutral-100 p-1"
    >
      {OPTIONS.map((opt) => {
        const active = templateId === opt.id
        return (
          <button
            key={opt.id}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={opt.label}
            title={opt.label}
            onClick={() => handleSelect(opt.id)}
            className={`inline-flex h-full items-center gap-1 rounded-md px-2.5 text-xs font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 ${
              active
                ? 'bg-white text-neutral-900 shadow-sm ring-1 ring-neutral-200'
                : 'text-neutral-500 hover:text-neutral-900'
            }`}
          >
            {opt.short}
            {active && <Check className="h-3 w-3" aria-hidden />}
          </button>
        )
      })}
    </div>
  )
}
