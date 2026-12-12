import type { LocalDate } from './types.ts'

/** The calendar date of `instant` in the local time zone, as 'YYYY-MM-DD'. */
export function toLocalDate(instant: Date): LocalDate {
  const year = instant.getFullYear()
  const month = String(instant.getMonth() + 1).padStart(2, '0')
  const day = String(instant.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}
