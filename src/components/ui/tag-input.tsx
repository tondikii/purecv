import { useId, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { X } from 'lucide-react'

type TagInputProps = {
  tags: string[]
  onChange: (tags: string[]) => void
  label?: string
  placeholder?: string
  id?: string
}

export function TagInput({
  tags,
  onChange,
  label,
  placeholder = 'Type and press Enter',
  id,
}: TagInputProps) {
  const autoId = useId()
  const inputId = id ?? autoId
  const [draft, setDraft] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  const commit = (raw = draft) => {
    const parts = raw
      .split(/[,;\n]+/)
      .map((p) => p.trim())
      .filter(Boolean)
    if (parts.length === 0) return
    const next = [...tags]
    for (const p of parts) {
      if (!next.includes(p)) next.push(p)
    }
    onChange(next)
    setDraft('')
  }

  const removeTag = (name: string) => onChange(tags.filter((t) => t !== name))

  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label htmlFor={inputId} className="text-xs font-medium text-neutral-900">
          {label}
        </label>
      )}
      <div
        onClick={() => inputRef.current?.focus()}
        className="flex cursor-text flex-wrap items-center gap-1 rounded-sm border border-neutral-300 bg-white px-2 py-1 transition-colors hover:border-neutral-400 focus-within:border-neutral-900 focus-within:ring-2 focus-within:ring-neutral-900 focus-within:ring-offset-1"
      >
        <AnimatePresence>
          {tags.filter(Boolean).map((tag) => (
            <motion.span
              key={tag}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.15 }}
              className="inline-flex items-center gap-1 rounded-sm bg-neutral-900 px-1.5 py-0.5 text-[11px] font-medium text-white"
            >
              {tag}
              <button
                type="button"
                aria-label={`Remove ${tag}`}
                onClick={(e) => {
                  e.stopPropagation()
                  removeTag(tag)
                }}
                className="flex h-3 w-3 cursor-pointer items-center justify-center rounded-sm hover:bg-white/20 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white"
              >
                <X className="h-2 w-2" />
              </button>
            </motion.span>
          ))}
        </AnimatePresence>
        <input
          ref={inputRef}
          id={inputId}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onPaste={(e) => {
            const text = e.clipboardData.getData('text')
            if (text && /[,;\n]/.test(text)) {
              e.preventDefault()
              commit(text)
            }
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ',') {
              e.preventDefault()
              commit()
            } else if (e.key === 'Backspace' && draft === '' && tags.length > 0) {
              onChange(tags.slice(0, -1))
            }
          }}
          onBlur={() => commit()}
          placeholder={tags.length === 0 ? placeholder : ''}
          className="min-w-[140px] flex-1 border-none bg-transparent px-0.5 py-0.5 text-[13px] text-neutral-900 placeholder:text-neutral-400 focus:outline-none"
        />
      </div>
    </div>
  )
}
