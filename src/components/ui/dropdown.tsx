import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'

type DropdownProps = {
  /** Renders the trigger button's inner content. */
  trigger: (open: boolean) => ReactNode
  children: ReactNode
  label: string
  align?: 'left' | 'right'
  triggerClassName?: string
  panelClassName?: string
}

/**
 * Lightweight popover menu with outside-click and Escape dismissal.
 * Stays mounted so focus/layout never jumps; the panel is clipped by nothing
 * (the shell does not set overflow-hidden on this stack).
 */
export function Dropdown({
  trigger,
  children,
  label,
  align = 'right',
  triggerClassName = '',
  panelClassName = '',
}: DropdownProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!open) return
    const onPointerDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false)
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={label}
        onClick={() => setOpen((o) => !o)}
        className={`inline-flex h-9 cursor-pointer select-none items-center justify-center gap-1.5 rounded-md border border-neutral-200 bg-white px-2.5 text-neutral-700 shadow-sm transition-all duration-150 hover:border-neutral-300 hover:bg-neutral-50 hover:text-neutral-900 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:ring-offset-2 ${triggerClassName}`}
      >
        {trigger(open)}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            aria-label={label}
            initial={{ opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.98 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => {
              const target = e.target as HTMLElement
              // Close after selecting a menuitem — but keep open for embedded
              // controls like the mobile TemplatePickerSegmented (role=radio).
              if (target.closest('[role="menuitem"]')) setOpen(false)
            }}
            className={`absolute top-full z-50 mt-2 origin-top rounded-xl border border-neutral-200 bg-white p-1.5 shadow-[0_20px_50px_-12px_rgba(0,0,0,0.35),0_2px_8px_rgba(0,0,0,0.08)] ${
              align === 'right' ? 'right-0' : 'left-0'
            } ${panelClassName}`}
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
