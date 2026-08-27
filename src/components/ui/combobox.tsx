import { useId, useMemo } from 'react'
import { useCombobox } from 'downshift'
import { Check, ChevronDown } from 'lucide-react'

type ComboBoxProps = {
  label: string
  options: string[]
  value: string
  onChange: (value: string) => void
  placeholder?: string
  error?: string
  id?: string
}

/**
 * Searchable, free-text combobox powered by downshift's useCombobox.
 * Suggests curated options while always letting the user type their own value.
 * Every keystroke flows back through onChange (free text is never forced),
 * and the component never hides the rest of the page.
 */
export function ComboBox({
  label,
  options,
  value,
  onChange,
  placeholder = '',
  error,
  id,
}: ComboBoxProps) {
  const autoId = useId()
  const fieldId = (id ?? autoId).replace(/:/g, '')
  const errorId = error ? `${fieldId}-error` : undefined

  const filtered = useMemo(() => {
    const q = value.trim().toLowerCase()
    if (!q) return options
    return options.filter((o) => o.toLowerCase().includes(q))
  }, [value, options])

  const {
    isOpen,
    getInputProps,
    getToggleButtonProps,
    getMenuProps,
    getItemProps,
    highlightedIndex,
  } = useCombobox({
    id: fieldId,
    items: filtered,
    inputValue: value,
    onInputValueChange: ({ inputValue }) => onChange(inputValue ?? ''),
    onSelectedItemChange: ({ selectedItem }) => {
      if (selectedItem != null) onChange(selectedItem)
    },
  })

  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={fieldId} className="text-sm font-medium text-neutral-900">
        {label}
      </label>
      <div className="relative">
        <input
          {...getInputProps({
            'aria-labelledby': undefined,
            'aria-invalid': !!error,
            'aria-describedby': errorId,
          })}
          id={fieldId}
          placeholder={placeholder}
          autoComplete="off"
          className={`w-full rounded-sm border bg-white py-2 pl-3 pr-9 text-sm text-neutral-900 transition-colors placeholder:text-neutral-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:ring-offset-1 disabled:opacity-50 ${
            error ? 'border-red-500' : 'border-neutral-300 hover:border-neutral-400'
          }`}
        />
        <button
          type="button"
          aria-label={`Show ${label} options`}
          className="absolute right-2 top-1/2 flex h-5 w-5 -translate-y-1/2 cursor-pointer items-center justify-center rounded-sm text-neutral-400 hover:text-neutral-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900"
          {...getToggleButtonProps()}
        >
          <ChevronDown className="h-4 w-4" />
        </button>
        <ul
          className={`absolute left-0 right-0 top-full z-50 mt-1 max-h-64 overflow-auto rounded-sm border border-neutral-200 bg-white py-1 shadow-[0_8px_24px_-12px_rgba(0,0,0,0.2)] ${
            isOpen && filtered.length > 0 ? 'block' : 'hidden'
          }`}
          {...getMenuProps()}
        >
          {isOpen &&
            filtered.map((opt, index) => {
              const isSelected = opt === value
              return (
                <li
                  key={opt}
                  {...getItemProps({ item: opt, index })}
                  className={`flex cursor-pointer items-center justify-between gap-2 px-3 py-2 text-sm transition-colors ${
                    highlightedIndex === index
                      ? 'bg-neutral-100 text-neutral-900'
                      : 'text-neutral-700'
                  }`}
                >
                  <span className="truncate">{opt}</span>
                  {isSelected && <Check className="h-4 w-4 shrink-0 text-neutral-900" />}
                </li>
              )
            })}
        </ul>
      </div>
      {value.trim() !== '' && filtered.length === 0 && (
        <p className="text-xs text-neutral-400">No suggestions — keep typing to add your own.</p>
      )}
      {error && (
        <p id={errorId} className="text-xs text-red-700" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
