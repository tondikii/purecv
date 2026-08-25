import { format, isValid, parseISO } from 'date-fns'

export function parseIsoDate(iso: string): { y: number; m: number; d?: number } | null {
  if (!iso) return null
  const m = /^(\d{4})-(\d{2})(?:-(\d{2}))?$/.exec(iso)
  if (!m) return null
  return { y: Number(m[1]), m: Number(m[2]), d: m[3] ? Number(m[3]) : undefined }
}

export function toIsoMonth(y: number, m: number): string {
  return `${y}-${String(m).padStart(2, '0')}`
}

export function toIsoDate(y: number, m: number, d: number): string {
  return `${toIsoMonth(y, m)}-${String(d).padStart(2, '0')}`
}

export function formatIsoDate(iso: string): string {
  if (!iso) return ''
  const date = parseISO(iso)
  if (!isValid(date)) return ''
  return /^\d{4}-\d{2}$/.test(iso) ? format(date, 'MMM yyyy') : format(date, 'd MMM yyyy')
}

export function isValidIsoDate(iso: string): boolean {
  return /^\d{4}-(0[1-9]|1[0-2])(-(0[1-9]|[12]\d|3[01]))?$/.test(iso)
}

export function todayIso(): string {
  const now = new Date()
  return toIsoDate(now.getFullYear(), now.getMonth() + 1, now.getDate())
}
