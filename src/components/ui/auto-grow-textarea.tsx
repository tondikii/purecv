import TextareaAutosize from 'react-textarea-autosize'
import type { TextareaAutosizeProps } from 'react-textarea-autosize'

type AutoGrowTextareaProps = Omit<
  TextareaAutosizeProps,
  'minRows' | 'maxRows' | 'value' | 'onChange'
> & {
  value: string
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void
  minRows?: number
  onEnter?: () => void
}

export function AutoGrowTextarea({
  value,
  onChange,
  minRows = 1,
  className = '',
  onEnter,
  onKeyDown,
  ...props
}: AutoGrowTextareaProps) {
  return (
    <TextareaAutosize
      minRows={minRows}
      maxRows={12}
      value={value}
      onChange={onChange}
      onKeyDown={(e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault()
          onEnter?.()
          return
        }
        onKeyDown?.(e)
      }}
      className={`w-full resize-none rounded-sm border border-neutral-300 bg-white px-3 py-2 text-sm leading-relaxed text-neutral-900 transition-colors placeholder:text-neutral-400 hover:border-neutral-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:ring-offset-1 disabled:opacity-50 ${className}`}
      {...props}
    />
  )
}
