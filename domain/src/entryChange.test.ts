import { describe, expect, it } from 'vitest'
import { applyChange } from './entryChange.ts'
import { RuleError } from './progress.ts'
import { makeEntry } from './testing/makeEntry.ts'
import { makeTitle } from './testing/makeTitle.ts'

const NOW = new Date(2026, 11, 12, 20, 0)
const title = makeTitle()
const completed = makeEntry({ status: 'completed', progress: 28 })

describe('applyChange', () => {
  it('applies a status or a progress change by the rules', () => {
    expect(applyChange(makeEntry(), title, { status: 'watching' }, NOW).status).toBe('watching')
    expect(applyChange(makeEntry(), title, { progress: 1 }, NOW).status).toBe('watching')
  })

  it('sets and clears dates without touching anything else', () => {
    const dates = { startedAt: '2019-03-01', finishedAt: '2019-04-01' }
    const result = applyChange(completed, title, dates, NOW)
    expect(result).toEqual({ ...completed, ...dates, updatedAt: NOW.toISOString() })
    expect(applyChange(result, title, { startedAt: null, finishedAt: null }, NOW).finishedAt).toBeNull()
  })

  it('accepts only one of the dates, and the same day for both', () => {
    expect(() => applyChange(completed, title, { startedAt: null, finishedAt: '2019-04-01' }, NOW)).not.toThrow()
    expect(() =>
      applyChange(completed, title, { startedAt: '2019-04-01', finishedAt: '2019-04-01' }, NOW),
    ).not.toThrow()
  })

  it.each([
    ['finishing before starting', completed, { startedAt: '2020-01-02', finishedAt: '2020-01-01' }],
    ['a day that does not exist', completed, { startedAt: '2026-02-30', finishedAt: null }],
    ['something that is not a date', completed, { startedAt: 'yesterday', finishedAt: null }],
    ['a finish date while still watching', makeEntry({ status: 'watching' }), { startedAt: null, finishedAt: '2020-01-01' }],
    ['a start date on a planned title', makeEntry(), { startedAt: '2020-01-01', finishedAt: null }],
  ])('refuses %s', (_case, entry, dates) => {
    expect(() => applyChange(entry, title, dates, NOW)).toThrow(RuleError)
  })
})
