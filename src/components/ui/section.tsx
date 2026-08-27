import { useState } from 'react'
import type { ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'

type SectionProps = {
  title: string
  defaultOpen?: boolean
  children: ReactNode
}

export function Section({ title, defaultOpen = true, children }: SectionProps) {
  const [open, setOpen] = useState(defaultOpen)

  return (
    <motion.section
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="overflow-hidden rounded-sm border border-neutral-200 bg-white"
    >
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="flex w-full cursor-pointer items-center justify-between px-3 py-2.5 text-left transition-colors hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:ring-offset-1"
      >
        <h2 className="text-xs font-semibold uppercase tracking-wide text-neutral-900">{title}</h2>
        <motion.span
          aria-hidden
          animate={{ rotate: open ? 0 : 90 }}
          transition={{ duration: 0.2 }}
          className="flex h-4 w-4 items-center justify-center text-base leading-none text-neutral-400"
        >
          {open ? '−' : '+'}
        </motion.span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <div className="border-t border-neutral-100 p-3">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  )
}
