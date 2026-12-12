import type { LocalDate } from './types.ts'

/** The calendar date of `instant` in the local time zone, as 'YYYY-MM-DD'. */
export function toLocalDate(instant: Date): LocalDate {
  const year = instant.getFullYear()
  const month = String(instant.getMonth() + 1).padStart(2, '0')
  const day = String(instant.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/** Whether this is a day that exists, as 'YYYY-MM-DD'. 2026-02-30 isn't. */
export function isLocalDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const parsed = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(value)
}
