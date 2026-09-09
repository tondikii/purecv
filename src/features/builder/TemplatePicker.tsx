import { useUiStore } from '../../stores/uiStore'
import { useResumeStore } from '../../stores/resumeStore'
import type { TemplateId } from '../../types/resume'

const OPTIONS: Array<{ id: TemplateId; label: string }> = [
  { id: 'ats-clean', label: 'ATS Clean' },
  { id: 'minimal', label: 'Minimal' },
  { id: 'modern', label: 'Modern' },
]

export function TemplatePicker({ className = '' }: { className?: string }) {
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
      className={`inline-flex flex-wrap gap-0.5 rounded-lg border border-neutral-200 bg-neutral-100 p-0.5 ${className}`}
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
            onClick={() => handleSelect(opt.id)}
            className={`cursor-pointer whitespace-nowrap rounded-md px-2.5 py-1.5 text-[13px] font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 ${
              active
                ? 'bg-white text-neutral-900 shadow-sm'
                : 'text-neutral-500 hover:text-neutral-900'
            }`}
          >
            {opt.label}
          </button>
        )
      })}
    </div>
  )
}
