import { useId, useMemo } from 'react'
import { useCombobox } from 'downshift'
import { AnimatePresence, motion } from 'motion/react'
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
    <div className="flex min-w-0 flex-col gap-1">
      <label htmlFor={fieldId} className="text-xs font-medium text-neutral-900">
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
          className={`w-full rounded-sm border bg-white py-1.5 pl-2.5 pr-8 text-[13px] text-neutral-900 transition-colors placeholder:text-neutral-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:ring-offset-1 disabled:opacity-50 ${
            error ? 'border-red-500' : 'border-neutral-300 hover:border-neutral-400'
          }`}
        />
        <button
          type="button"
          aria-label={`Show ${label} options`}
          className="absolute right-2 top-1/2 flex h-4 w-4 -translate-y-1/2 cursor-pointer items-center justify-center rounded-sm text-neutral-400 transition-transform hover:text-neutral-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900"
          {...getToggleButtonProps()}
        >
          <ChevronDown
            className={`h-3.5 w-3.5 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
          />
        </button>
        {/* getMenuProps must stay mounted even when closed so downshift can
            associate the listbox with the input — this silences its
            "forgot to call getMenuProps" warning. */}
        <ul
          {...getMenuProps({
            className: `absolute left-0 right-0 top-full z-50 mt-1 max-h-64 overflow-auto rounded-sm border border-neutral-200 bg-white shadow-[0_8px_24px_-12px_rgba(0,0,0,0.2)] ${
              isOpen && filtered.length > 0 ? 'py-1' : 'pointer-events-none'
            }`,
          })}
        >
          <AnimatePresence initial={false}>
            {isOpen &&
              filtered.map((opt, index) => {
                const isSelected = opt === value
                return (
                  <motion.li
                    key={opt}
                    {...getItemProps({ item: opt, index })}
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.15, ease: 'easeOut' }}
                    className={`flex cursor-pointer items-center justify-between gap-2 px-2.5 py-1.5 text-[13px] transition-colors ${
                      highlightedIndex === index
                        ? 'bg-neutral-100 text-neutral-900'
                        : 'text-neutral-700'
                    }`}
                  >
                    <span className="truncate">{opt}</span>
                    {isSelected && <Check className="h-3.5 w-3.5 shrink-0 text-neutral-900" />}
                  </motion.li>
                )
              })}
          </AnimatePresence>
        </ul>
      </div>
      {error && (
        <p id={errorId} className="text-[11px] text-red-700" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
