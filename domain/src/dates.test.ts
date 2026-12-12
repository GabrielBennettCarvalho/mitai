import { describe, expect, it } from 'vitest'
import { toLocalDate } from './dates.ts'

describe('toLocalDate', () => {
  it('formats the local calendar date with zero padding', () => {
    expect(toLocalDate(new Date(2026, 0, 5, 9, 30))).toBe('2026-01-05')
  })

  it('uses the local date late at night, not the UTC one', () => {
    expect(toLocalDate(new Date(2026, 11, 31, 23, 59))).toBe('2026-12-31')
  })
})
