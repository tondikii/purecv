import { useUiStore } from '../../stores/uiStore'
import { useResumeStore } from '../../stores/resumeStore'
import type { TemplateId } from '../../types/resume'

const OPTIONS: Array<{ id: TemplateId; label: string; desc: string }> = [
  { id: 'ats-clean', label: 'ATS Clean', desc: 'Single column, parser-safe — built to pass ATS' },
  { id: 'modern', label: 'Modern', desc: 'Accent header + skill bars, two-zone layout' },
  { id: 'minimal', label: 'Minimal', desc: 'Monochrome, typographic hierarchy only' },
]

export function TemplatePicker() {
  const templateId = useUiStore((s) => s.templateId)
  const setTemplateId = useUiStore((s) => s.setTemplateId)

  const handleSelect = (id: TemplateId) => {
    setTemplateId(id)
    // persist to resume meta
    const current = useResumeStore.getState().data
    useResumeStore.getState().setData({ ...current, meta: { ...current.meta, templateId: id } })
  }

  return (
    <div role="radiogroup" aria-label="Template" className="flex flex-col gap-2">
      {OPTIONS.map((opt) => (
        <button
          key={opt.id}
          type="button"
          role="radio"
          aria-checked={templateId === opt.id}
          onClick={() => handleSelect(opt.id)}
          className={`rounded border p-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-900 ${templateId === opt.id ? 'border-gray-900 bg-gray-50' : 'border-gray-200 hover:bg-gray-50'}`}
        >
          <span className="text-sm font-medium">{opt.label}</span>
          <p className="text-xs text-gray-500">{opt.desc}</p>
        </button>
      ))}
    </div>
  )
}
