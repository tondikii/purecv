import { useEffect } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { AlertCircle, Check, Info, X } from 'lucide-react'
import { create } from 'zustand'

export type ToastType = 'success' | 'error' | 'info'

export type ToastItem = {
  id: number
  type: ToastType
  message: string
}

type ToastStore = {
  toasts: ToastItem[]
  push: (type: ToastType, message: string) => void
  remove: (id: number) => void
}

let toastId = 0

export const useToastStore = create<ToastStore>((set) => ({
  toasts: [],
  push: (type, message) => {
    const id = ++toastId
    set((s) => ({ toasts: [...s.toasts, { id, type, message }] }))
  },
  remove: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}))

export function toast(type: ToastType, message: string) {
  useToastStore.getState().push(type, message)
}

const ICONS: Record<ToastType, typeof Check> = {
  success: Check,
  error: AlertCircle,
  info: Info,
}

const ACCENT: Record<ToastType, string> = {
  success: 'text-neutral-900',
  error: 'text-red-700',
  info: 'text-neutral-500',
}

function ToastCard({ item, onDone }: { item: ToastItem; onDone: () => void }) {
  useEffect(() => {
    const timer = setTimeout(onDone, 4000)
    return () => clearTimeout(timer)
  }, [onDone])

  const Icon = ICONS[item.type]

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 16, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 8, scale: 0.98 }}
      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
      role="status"
      className="pointer-events-auto flex w-full max-w-sm items-start gap-2.5 rounded-lg border border-neutral-200 bg-white px-3.5 py-3 shadow-[0_8px_24px_-12px_rgba(0,0,0,0.25)]"
    >
      <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${ACCENT[item.type]}`} aria-hidden />
      <p className="flex-1 text-[13px] leading-relaxed text-neutral-800">{item.message}</p>
      <button
        type="button"
        onClick={onDone}
        aria-label="Dismiss notification"
        className="flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded-sm text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </motion.div>
  )
}

export function Toaster() {
  const toasts = useToastStore((s) => s.toasts)
  const remove = useToastStore((s) => s.remove)

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-[60] flex flex-col items-center gap-2 p-4 sm:items-end sm:pr-6">
      <AnimatePresence>
        {toasts.map((t) => (
          <ToastCard key={t.id} item={t} onDone={() => remove(t.id)} />
        ))}
      </AnimatePresence>
    </div>
  )
}
