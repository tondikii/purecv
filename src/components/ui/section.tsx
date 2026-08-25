import { useState } from 'react'
import type { ReactNode } from 'react'

type SectionProps = {
  title: string
  defaultOpen?: boolean
  children: ReactNode
}

export function Section({ title, defaultOpen = true, children }: SectionProps) {
  const [open, setOpen] = useState(defaultOpen)

  return (
    <section className="rounded border border-gray-200 bg-white">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between px-4 py-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
      >
        <h2 className="text-base font-semibold text-gray-900">{title}</h2>
        <span aria-hidden className="text-gray-500">
          {open ? '−' : '+'}
        </span>
      </button>
      {open && <div className="border-t border-gray-200 p-4">{children}</div>}
    </section>
  )
}
