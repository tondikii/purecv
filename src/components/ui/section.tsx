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
    <section className="rounded-sm border border-neutral-200 bg-white">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="flex w-full cursor-pointer items-center justify-between border-b border-neutral-100 px-4 py-3 text-left transition-colors hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:ring-offset-1"
      >
        <h2 className="text-sm font-semibold uppercase tracking-wide text-neutral-900">{title}</h2>
        <span
          aria-hidden
          className="flex h-5 w-5 items-center justify-center text-lg leading-none text-neutral-400"
        >
          {open ? '−' : '+'}
        </span>
      </button>
      {open && <div className="p-4">{children}</div>}
    </section>
  )
}
