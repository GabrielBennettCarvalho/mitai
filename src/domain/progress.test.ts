import { describe, expect, it } from 'vitest'
import { setProgress, setStatus } from './progress'
import type { Entry } from './types'

const NOW = new Date(2026, 11, 11, 20, 0)
const TODAY = '2026-12-11'

function makeEntry(overrides: Partial<Entry> = {}): Entry {
  return {
    id: 'e1',
    title: 'Frieren',
    mediaType: 'anime',
    status: 'planned',
    progress: 0,
    totalEpisodes: 28,
    score: null,
    notes: '',
    startedAt: null,
    finishedAt: null,
    addedAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    source: null,
    ...overrides,
  }
}

describe('setProgress', () => {
  it('rejects negative, fractional and too-large progress', () => {
    const entry = makeEntry()
    expect(() => setProgress(entry, -1, NOW)).toThrow(RangeError)
    expect(() => setProgress(entry, 1.5, NOW)).toThrow(RangeError)
    expect(() => setProgress(entry, 29, NOW)).toThrow(RangeError)
  })

  it('allows any whole number when the episode count is unknown', () => {
    const entry = makeEntry({ status: 'watching', totalEpisodes: null })
    expect(setProgress(entry, 500, NOW).progress).toBe(500)
  })

  it('starts a planned title on its first episode', () => {
    const result = setProgress(makeEntry(), 1, NOW)
    expect(result.status).toBe('watching')
    expect(result.startedAt).toBe(TODAY)
  })

  it('keeps a planned title at 0 episodes as planned, with no start date', () => {
    const result = setProgress(makeEntry(), 0, NOW)
    expect(result.status).toBe('planned')
    expect(result.startedAt).toBeNull()
  })

  it('gives a dropped title with no start date one when it is resumed', () => {
    const entry = makeEntry({ status: 'dropped', progress: 3, startedAt: null })
    const result = setProgress(entry, 4, NOW)
    expect(result.status).toBe('watching')
    expect(result.startedAt).toBe(TODAY)
  })

  it('resumes a dropped title and keeps its original start date', () => {
    const entry = makeEntry({ status: 'dropped', progress: 3, startedAt: '2026-03-01' })
    const result = setProgress(entry, 4, NOW)
    expect(result.status).toBe('watching')
    expect(result.startedAt).toBe('2026-03-01')
  })

  it('completes a title on its last episode', () => {
    const entry = makeEntry({ status: 'watching', progress: 27, startedAt: '2026-11-01' })
    const result = setProgress(entry, 28, NOW)
    expect(result.status).toBe('completed')
    expect(result.finishedAt).toBe(TODAY)
  })

  it('keeps the original finish date when a completed title is set to its last episode again', () => {
    const entry = makeEntry({ status: 'completed', progress: 28, finishedAt: '2026-11-30' })
    const result = setProgress(entry, 28, NOW)
    expect(result.status).toBe('completed')
    expect(result.finishedAt).toBe('2026-11-30')
  })

  it('never completes a title whose episode count is unknown', () => {
    const entry = makeEntry({ status: 'watching', totalEpisodes: null })
    expect(setProgress(entry, 12, NOW).status).toBe('watching')
  })

  it('reopens a completed title when progress goes back down', () => {
    const entry = makeEntry({ status: 'completed', progress: 28, finishedAt: '2026-11-30' })
    const result = setProgress(entry, 20, NOW)
    expect(result.status).toBe('watching')
    expect(result.finishedAt).toBeNull()
  })

  it('keeps a watching title at 0 episodes as watching', () => {
    const entry = makeEntry({ status: 'watching', progress: 2 })
    expect(setProgress(entry, 0, NOW).status).toBe('watching')
  })

  it('treats a movie as one episode', () => {
    const movie = makeEntry({ mediaType: 'movie', totalEpisodes: 1 })
    const result = setProgress(movie, 1, NOW)
    expect(result.status).toBe('completed')
    expect(result.startedAt).toBe(TODAY)
    expect(result.finishedAt).toBe(TODAY)
  })

  it('returns a new entry, leaves the input unchanged and updates updatedAt', () => {
    const entry = makeEntry()
    const snapshot = structuredClone(entry)
    const result = setProgress(entry, 1, NOW)
    expect(result).not.toBe(entry)
    expect(entry).toEqual(snapshot)
    expect(result.updatedAt).toBe(NOW.toISOString())
  })
})

describe('setStatus', () => {
  it('fills progress and both dates when marking completed', () => {
    const result = setStatus(makeEntry(), 'completed', NOW)
    expect(result.progress).toBe(28)
    expect(result.startedAt).toBe(TODAY)
    expect(result.finishedAt).toBe(TODAY)
  })

  it('leaves progress alone when completing a title with an unknown episode count', () => {
    const entry = makeEntry({ status: 'watching', progress: 40, totalEpisodes: null })
    expect(setStatus(entry, 'completed', NOW).progress).toBe(40)
  })

  it('keeps existing dates when marking completed', () => {
    const entry = makeEntry({ status: 'watching', startedAt: '2026-02-02' })
    expect(setStatus(entry, 'completed', NOW).startedAt).toBe('2026-02-02')
  })

  it('sets the start date and clears the finish date when marking watching', () => {
    const entry = makeEntry({ status: 'completed', progress: 28, finishedAt: '2026-11-30' })
    const result = setStatus(entry, 'watching', NOW)
    expect(result.startedAt).toBe(TODAY)
    expect(result.finishedAt).toBeNull()
  })

  it('resets progress and dates when moving back to plan to watch', () => {
    const entry = makeEntry({
      status: 'dropped',
      progress: 5,
      startedAt: '2026-03-01',
    })
    const result = setStatus(entry, 'planned', NOW)
    expect(result.progress).toBe(0)
    expect(result.startedAt).toBeNull()
    expect(result.finishedAt).toBeNull()
  })

  it('keeps progress and dates when dropping', () => {
    const entry = makeEntry({ status: 'watching', progress: 5, startedAt: '2026-03-01' })
    const result = setStatus(entry, 'dropped', NOW)
    expect(result.status).toBe('dropped')
    expect(result.progress).toBe(5)
    expect(result.startedAt).toBe('2026-03-01')
  })

  it('returns a new entry, leaves the input unchanged and updates updatedAt', () => {
    const entry = makeEntry()
    const snapshot = structuredClone(entry)
    const result = setStatus(entry, 'watching', NOW)
    expect(result).not.toBe(entry)
    expect(entry).toEqual(snapshot)
    expect(result.updatedAt).toBe(NOW.toISOString())
  })
})
