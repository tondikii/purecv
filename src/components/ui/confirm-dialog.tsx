import { useEffect, useRef } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { create } from 'zustand'

import { Button } from './button'

export type ConfirmOptions = {
  title: string
  message: string
  confirmLabel?: string
  cancelLabel?: string
  destructive?: boolean
}

type ConfirmState = {
  opts: (ConfirmOptions & { resolve: (value: boolean) => void }) | null
  open: (opts: ConfirmOptions) => Promise<boolean>
  close: (value: boolean) => void
}

export const useConfirmStore = create<ConfirmState>((set) => ({
  opts: null,
  open: (opts) => new Promise((resolve) => set({ opts: { ...opts, resolve } })),
  close: (value) => {
    set((s) => {
      s.opts?.resolve(value)
      return { opts: null }
    })
  },
}))

export async function confirmDialog(opts: ConfirmOptions): Promise<boolean> {
  return useConfirmStore.getState().open(opts)
}

export function ConfirmDialogHost() {
  const opts = useConfirmStore((s) => s.opts)
  const close = useConfirmStore((s) => s.close)
  const cancelRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!opts) return
    cancelRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [opts, close])

  return (
    <AnimatePresence>
      {opts && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-[70] flex items-center justify-center p-4"
        >
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"
            onClick={() => close(false)}
            aria-hidden
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="confirm-title"
            aria-describedby="confirm-desc"
            className="relative w-full max-w-sm rounded-xl border border-neutral-200 bg-white p-5 shadow-[0_24px_48px_-24px_rgba(0,0,0,0.35)]"
          >
            <h2 id="confirm-title" className="text-sm font-semibold text-neutral-900">
              {opts.title}
            </h2>
            <p id="confirm-desc" className="mt-1.5 text-[13px] leading-relaxed text-neutral-600">
              {opts.message}
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <Button variant="secondary" size="md" ref={cancelRef} onClick={() => close(false)}>
                {opts.cancelLabel ?? 'Cancel'}
              </Button>
              <Button
                variant={opts.destructive ? 'dangerOutline' : 'primary'}
                size="md"
                onClick={() => close(true)}
              >
                {opts.confirmLabel ?? 'Confirm'}
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
