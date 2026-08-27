import { useEffect, useId, useRef, useState } from 'react'
import { format, parseISO } from 'date-fns'
import { AnimatePresence, motion } from 'motion/react'
import { Calendar, ChevronLeft, ChevronRight, X } from 'lucide-react'
import { DayPicker } from 'react-day-picker'
import 'react-day-picker/style.css'

import { formatIsoDate, parseIsoDate, toIsoDate, toIsoMonth } from '../../lib/date'

type DateFieldProps = {
  label: string
  value: string
  onChange: (iso: string) => void
  id?: string
  allowMonthOnly?: boolean
}

export function DateField({ label, value, onChange, id, allowMonthOnly = true }: DateFieldProps) {
  const autoId = useId()
  const fieldId = id ?? autoId
  const rootRef = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [mode, setMode] = useState<'month' | 'date'>(parseIsoDate(value)?.d ? 'date' : 'month')

  const parsed = parseIsoDate(value)
  const [cursorY, setCursorY] = useState(parsed?.y ?? new Date().getFullYear())
  const [cursorM, setCursorM] = useState(parsed?.m ?? new Date().getMonth() + 1)

  useEffect(() => {
    const p = parseIsoDate(value)
    if (p) {
      setCursorY(p.y)
      setCursorM(p.m)
    }
  }, [value])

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

  const openPicker = () => {
    setMode(parseIsoDate(value)?.d ? 'date' : 'month')
    setOpen((o) => !o)
  }

  const selectMonth = (m: number) => {
    onChange(toIsoMonth(cursorY, m))
    setOpen(false)
  }

  const cursorDate = () => new Date(cursorY, cursorM - 1, 1)
  const selectedDate = parsed?.d ? parseISO(toIsoDate(parsed.y, parsed.m, parsed.d)) : undefined

  return (
    <div ref={rootRef} className="relative flex flex-col gap-1">
      <label htmlFor={fieldId} className="text-xs font-medium text-neutral-900">
        {label}
      </label>
      <button
        type="button"
        id={fieldId}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={value ? formatIsoDate(value) : 'Select date'}
        onClick={openPicker}
        className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-sm border border-neutral-300 bg-white px-2.5 py-1.5 text-[13px] text-neutral-900 transition-colors hover:border-neutral-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:ring-offset-1"
      >
        <span className={value ? 'text-neutral-900' : 'text-neutral-400'}>
          {value ? formatIsoDate(value) : 'Select date'}
        </span>
        <span className="flex items-center gap-1">
          {value && (
            <span
              role="button"
              tabIndex={0}
              aria-label="Clear date"
              onClick={(e) => {
                e.stopPropagation()
                onChange('')
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.stopPropagation()
                  onChange('')
                }
              }}
              className="flex h-4 w-4 items-center justify-center rounded-sm text-neutral-400 hover:bg-neutral-100 hover:text-neutral-900"
            >
              <X className="h-3 w-3" />
            </span>
          )}
          <Calendar className="h-4 w-4 text-neutral-500" />
        </span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            role="dialog"
            aria-label={`Pick ${label.toLowerCase()}`}
            className="absolute left-0 right-0 top-full z-20 mt-1 origin-top rounded-sm border border-neutral-200 bg-white p-3 shadow-lg"
          >
            <div className="mb-2 flex items-center justify-between">
              {allowMonthOnly ? (
                <div className="flex rounded-sm border border-neutral-200 p-0.5 text-xs">
                  <button
                    type="button"
                    onClick={() => setMode('month')}
                    aria-pressed={mode === 'month'}
                    className={`cursor-pointer rounded-sm px-2 py-1 transition-colors ${mode === 'month' ? 'bg-neutral-900 text-white' : 'text-neutral-600 hover:bg-neutral-100'}`}
                  >
                    Month
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode('date')}
                    aria-pressed={mode === 'date'}
                    className={`cursor-pointer rounded-sm px-2 py-1 transition-colors ${mode === 'date' ? 'bg-neutral-900 text-white' : 'text-neutral-600 hover:bg-neutral-100'}`}
                  >
                    Date
                  </button>
                </div>
              ) : (
                <div className="w-6" />
              )}

              {mode === 'month' && (
                <div className="flex items-center gap-1 text-sm font-medium">
                  <button
                    type="button"
                    aria-label="Previous year"
                    onClick={() => setCursorY((y) => y - 1)}
                    className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-sm text-neutral-600 hover:bg-neutral-100"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <span className="min-w-[64px] text-center text-neutral-900">{cursorY}</span>
                  <button
                    type="button"
                    aria-label="Next year"
                    onClick={() => setCursorY((y) => y + 1)}
                    className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-sm text-neutral-600 hover:bg-neutral-100"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>

            {mode === 'month' ? (
              <div className="grid grid-cols-3 gap-1">
                {Array.from({ length: 12 }).map((_, i) => {
                  const m = i + 1
                  const iso = toIsoMonth(cursorY, m)
                  const isSelected = iso === value
                  return (
                    <button
                      key={m}
                      type="button"
                      onClick={() => selectMonth(m)}
                      aria-pressed={isSelected}
                      className={`cursor-pointer rounded-sm px-2 py-2 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 ${
                        isSelected
                          ? 'bg-neutral-900 text-white'
                          : 'text-neutral-700 hover:bg-neutral-100'
                      }`}
                    >
                      {format(new Date(cursorY, m - 1, 1), 'MMM')}
                    </button>
                  )
                })}
              </div>
            ) : (
              <DayPicker
                mode="single"
                selected={selectedDate}
                onSelect={(d) => {
                  if (d) {
                    onChange(toIsoDate(d.getFullYear(), d.getMonth() + 1, d.getDate()))
                    setOpen(false)
                  }
                }}
                month={cursorDate()}
                onMonthChange={(m) => {
                  setCursorY(m.getFullYear())
                  setCursorM(m.getMonth() + 1)
                }}
                captionLayout="dropdown"
                startMonth={new Date(1950, 0, 1)}
                endMonth={new Date(new Date().getFullYear() + 5, 11, 31)}
                disabled={{ before: new Date(1900, 0, 1) }}
                modifiersClassNames={{
                  selected: 'rdp-selected-purecv',
                  today: 'rdp-today-purecv',
                }}
              />
            )}

            {value && (
              <div className="mt-2 border-t border-neutral-100 pt-2 text-right">
                <button
                  type="button"
                  onClick={() => {
                    onChange('')
                    setOpen(false)
                  }}
                  className="cursor-pointer text-xs text-neutral-500 underline-offset-2 hover:text-neutral-900 hover:underline"
                >
                  Clear
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
