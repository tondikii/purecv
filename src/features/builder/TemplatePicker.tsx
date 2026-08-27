import { AnimatePresence, motion } from 'motion/react'
import { Check } from 'lucide-react'

import { useUiStore } from '../../stores/uiStore'
import { useResumeStore } from '../../stores/resumeStore'
import type { TemplateId } from '../../types/resume'

const OPTIONS: Array<{ id: TemplateId; label: string; desc: string }> = [
  { id: 'ats-clean', label: 'ATS Clean', desc: 'Single column, parser-safe — built to pass ATS' },
  { id: 'minimal', label: 'Minimal', desc: 'Monochrome, typographic hierarchy only' },
  { id: 'modern', label: 'Modern', desc: 'Accent header + skill bars, two-zone layout' },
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
    <div role="radiogroup" aria-label="Template" className="flex flex-col gap-1.5">
      {OPTIONS.map((opt) => (
        <button
          key={opt.id}
          type="button"
          role="radio"
          aria-checked={templateId === opt.id}
          onClick={() => handleSelect(opt.id)}
          className={`group relative rounded border p-2 pr-8 text-left transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-900 ${
            templateId === opt.id
              ? 'border-gray-900 bg-gray-50'
              : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50 active:scale-[0.99]'
          }`}
        >
          <span className="text-[13px] font-medium">{opt.label}</span>
          <p className="text-[11px] text-gray-500">{opt.desc}</p>
          <AnimatePresence>
            {templateId === opt.id && (
              <motion.span
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 400, damping: 22 }}
                className="absolute right-2 top-2 flex h-4 w-4 items-center justify-center rounded-full bg-gray-900 text-white"
              >
                <Check className="h-2.5 w-2.5" aria-hidden />
              </motion.span>
            )}
          </AnimatePresence>
        </button>
      ))}
    </div>
  )
}
