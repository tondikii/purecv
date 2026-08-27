import type { ButtonHTMLAttributes } from 'react'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'dangerOutline'
  size?: 'sm' | 'md' | 'lg'
}

export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  ...props
}: ButtonProps) {
  const base =
    'inline-flex cursor-pointer select-none items-center justify-center rounded-sm font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:ring-offset-2 active:translate-y-px disabled:opacity-50 disabled:pointer-events-none'
  const variants = {
    primary: 'bg-neutral-900 text-white hover:bg-neutral-700',
    secondary:
      'border border-neutral-300 bg-white text-neutral-900 hover:border-neutral-500 hover:bg-neutral-50',
    ghost: 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900',
    danger: 'text-red-700 hover:bg-red-50',
    dangerOutline:
      'border border-red-200 bg-white text-red-700 hover:border-red-500 hover:bg-red-50',
  }
  const sizes = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-sm',
    lg: 'px-6 py-3 text-base',
  }
  return (
    <button className={`${base} ${variants[variant]} ${sizes[size]} ${className}`} {...props} />
  )
}
