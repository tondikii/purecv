import type { HTMLAttributes } from 'react'

export function Badge({ className = '', ...props }: HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={`inline-flex rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-800 ${className}`}
      {...props}
    />
  )
}
