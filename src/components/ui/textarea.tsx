import type { TextareaHTMLAttributes } from 'react'
import { useId } from 'react'

type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label: string
  error?: string
  helperText?: string
}

export function Textarea({
  label,
  error,
  helperText,
  id,
  className = '',
  ...props
}: TextareaProps) {
  const autoId = useId()
  const inputId = id ?? autoId
  const errorId = error ? `${inputId}-error` : undefined
  const helperId = helperText ? `${inputId}-helper` : undefined
  const describedBy = [errorId, helperId].filter(Boolean).join(' ') || undefined

  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={inputId} className="text-xs font-medium text-neutral-900">
        {label}
      </label>
      <textarea
        id={inputId}
        aria-invalid={!!error}
        aria-describedby={describedBy}
        className={`w-full rounded-sm border bg-white px-2.5 py-1.5 text-[13px] text-neutral-900 transition-colors placeholder:text-neutral-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:ring-offset-1 disabled:opacity-50 ${error ? 'border-red-500' : 'border-neutral-300 hover:border-neutral-400'} ${className}`}
        {...props}
      />
      {helperText && !error && (
        <p id={helperId} className="text-[11px] text-neutral-500">
          {helperText}
        </p>
      )}
      {error && (
        <p id={errorId} className="text-[11px] text-red-700" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
