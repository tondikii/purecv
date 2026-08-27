import { useId } from 'react'
import TextareaAutosize from 'react-textarea-autosize'
import type { TextareaAutosizeProps } from 'react-textarea-autosize'

type AutoGrowTextareaProps = Omit<
  TextareaAutosizeProps,
  'minRows' | 'maxRows' | 'value' | 'onChange' | 'id'
> & {
  value: string
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void
  minRows?: number
  onEnter?: () => void
  label?: string
  id?: string
  inputClassName?: string
}

export function AutoGrowTextarea({
  value,
  onChange,
  minRows = 1,
  className = '',
  inputClassName = '',
  onEnter,
  onKeyDown,
  label,
  id,
  ...props
}: AutoGrowTextareaProps) {
  const autoId = useId()
  const fieldId = id ?? autoId

  return (
    <div className={`flex min-w-0 flex-col gap-1 ${className}`}>
      {label && (
        <label htmlFor={fieldId} className="text-xs font-medium text-neutral-900">
          {label}
        </label>
      )}
      <TextareaAutosize
        id={fieldId}
        minRows={minRows}
        maxRows={12}
        value={value}
        onChange={onChange}
        onKeyDown={(e: React.KeyboardEvent<HTMLTextAreaElement>) => {
          // Enter only intercepts when a callback is provided (e.g. "add achievement")
          if (e.key === 'Enter' && !e.shiftKey && onEnter) {
            e.preventDefault()
            onEnter()
            return
          }
          onKeyDown?.(e)
        }}
        className={`w-full resize-none rounded-sm border border-neutral-300 bg-white px-2.5 py-1.5 text-[13px] leading-relaxed text-neutral-900 transition-colors placeholder:text-neutral-400 hover:border-neutral-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:ring-offset-1 disabled:opacity-50 ${inputClassName}`}
        {...props}
      />
    </div>
  )
}
