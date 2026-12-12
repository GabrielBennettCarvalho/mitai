import { describe, expect, it } from 'vitest'
import { RuleError, setProgress, setStatus, totalEpisodes } from './progress.ts'
import { makeEntry } from './testing/makeEntry.ts'
import { makeTitle } from './testing/makeTitle.ts'

const NOW = new Date(2026, 11, 11, 20, 0)
const TODAY = '2026-12-11'

// 28 episodes over two seasons.
const ended = makeTitle()
const ongoing = makeTitle({ ended: false })
const unknownCount = makeTitle({ seasons: [] })

describe('totalEpisodes', () => {
  it('adds up the seasons', () => {
    expect(totalEpisodes(ended)).toBe(28)
  })

  it('is null when there are no seasons', () => {
    expect(totalEpisodes(unknownCount)).toBeNull()
  })
})

describe('setProgress', () => {
  it('rejects negative, fractional and too-large progress', () => {
    const entry = makeEntry()
    expect(() => setProgress(entry, ended, -1, NOW)).toThrow(RuleError)
    expect(() => setProgress(entry, ended, 1.5, NOW)).toThrow(RuleError)
    expect(() => setProgress(entry, ended, 29, NOW)).toThrow(RuleError)
  })

  it('allows any whole number when the episode count is unknown', () => {
    const entry = makeEntry({ status: 'watching' })
    expect(setProgress(entry, unknownCount, 500, NOW).progress).toBe(500)
  })

  it('starts a planned title on its first episode', () => {
    const result = setProgress(makeEntry(), ended, 1, NOW)
    expect(result.status).toBe('watching')
    expect(result.startedAt).toBe(TODAY)
  })

  it('keeps a planned title at 0 episodes as planned, with no start date', () => {
    const result = setProgress(makeEntry(), ended, 0, NOW)
    expect(result.status).toBe('planned')
    expect(result.startedAt).toBeNull()
  })

  it('gives a dropped title with no start date one when it is resumed', () => {
    const entry = makeEntry({ status: 'dropped', progress: 3, startedAt: null })
    const result = setProgress(entry, ended, 4, NOW)
    expect(result.status).toBe('watching')
    expect(result.startedAt).toBe(TODAY)
  })

  it('resumes a dropped title and keeps its original start date', () => {
    const entry = makeEntry({ status: 'dropped', progress: 3, startedAt: '2026-03-01' })
    const result = setProgress(entry, ended, 4, NOW)
    expect(result.status).toBe('watching')
    expect(result.startedAt).toBe('2026-03-01')
  })

  it('leaves the start date empty when jumping ahead, which is catching up, not starting today', () => {
    const result = setProgress(makeEntry(), ended, 20, NOW)
    expect(result.status).toBe('watching')
    expect(result.startedAt).toBeNull()
  })

  it('leaves both dates empty when jumping straight to the end', () => {
    const result = setProgress(makeEntry(), ended, 28, NOW)
    expect(result.status).toBe('completed')
    expect(result.startedAt).toBeNull()
    expect(result.finishedAt).toBeNull()
  })

  it('carries on into the next season', () => {
    const entry = makeEntry({ status: 'watching', progress: 12 })
    const result = setProgress(entry, ended, 13, NOW)
    expect(result.status).toBe('watching')
    expect(result.progress).toBe(13)
  })

  it('completes a title on its last episode', () => {
    const entry = makeEntry({ status: 'watching', progress: 27, startedAt: '2026-11-01' })
    const result = setProgress(entry, ended, 28, NOW)
    expect(result.status).toBe('completed')
    expect(result.startedAt).toBe('2026-11-01')
    expect(result.finishedAt).toBe(TODAY)
  })

  it('stays watching on the latest episode of a series still being released', () => {
    const entry = makeEntry({ status: 'watching', progress: 27 })
    const result = setProgress(entry, ongoing, 28, NOW)
    expect(result.status).toBe('watching')
    expect(result.progress).toBe(28)
    expect(result.finishedAt).toBeNull()
  })

  it('keeps the original finish date when a completed title is set to its last episode again', () => {
    const entry = makeEntry({ status: 'completed', progress: 28, finishedAt: '2026-11-30' })
    const result = setProgress(entry, ended, 28, NOW)
    expect(result.status).toBe('completed')
    expect(result.finishedAt).toBe('2026-11-30')
  })

  it('never completes a title whose episode count is unknown', () => {
    const entry = makeEntry({ status: 'watching' })
    expect(setProgress(entry, unknownCount, 12, NOW).status).toBe('watching')
  })

  it('never completes a title with no episodes yet', () => {
    const empty = makeTitle({ seasons: [{ number: 1, name: 'Season 1', episodes: 0 }] })
    expect(setProgress(makeEntry(), empty, 0, NOW).status).toBe('planned')
  })

  it('reopens a completed title when progress goes back down', () => {
    const entry = makeEntry({ status: 'completed', progress: 28, finishedAt: '2026-11-30' })
    const result = setProgress(entry, ended, 20, NOW)
    expect(result.status).toBe('watching')
    expect(result.finishedAt).toBeNull()
  })

  it('keeps a watching title at 0 episodes as watching', () => {
    const entry = makeEntry({ status: 'watching', progress: 2 })
    expect(setProgress(entry, ended, 0, NOW).status).toBe('watching')
  })

  it('treats a movie as one episode', () => {
    const movie = makeTitle({
      mediaType: 'movie',
      seasons: [{ number: 1, name: 'Movie', episodes: 1 }],
    })
    const result = setProgress(makeEntry(), movie, 1, NOW)
    expect(result.status).toBe('completed')
    expect(result.startedAt).toBe(TODAY)
    expect(result.finishedAt).toBe(TODAY)
  })

  describe('when a completed series comes back with a new season', () => {
    const revived = makeTitle({
      ended: false,
      seasons: [...ended.seasons, { number: 3, name: 'Season 3', episodes: 10 }],
    })
    const entry = makeEntry({ status: 'completed', progress: 28, finishedAt: '2024-11-30' })

    it('reopens it on the first new episode', () => {
      const result = setProgress(entry, revived, 29, NOW)
      expect(result.status).toBe('watching')
      expect(result.startedAt).toBeNull()
      expect(result.finishedAt).toBeNull()
    })

    it('reopens it even when jumping straight to the latest episode', () => {
      expect(setProgress(entry, revived, 38, NOW).status).toBe('watching')
    })

    it('leaves it completed while progress stays the same', () => {
      const result = setProgress(entry, revived, 28, NOW)
      expect(result.status).toBe('completed')
      expect(result.finishedAt).toBe('2024-11-30')
    })
  })

  it('returns a new entry, leaves the input unchanged and updates updatedAt', () => {
    const entry = makeEntry()
    const result = setProgress(entry, ended, 1, NOW)
    expect(result).not.toBe(entry)
    expect(entry).toEqual(makeEntry())
    expect(result.updatedAt).toBe(NOW.toISOString())
  })
})

describe('setStatus', () => {
  it('fills progress but no dates when going straight from plan to watch to completed', () => {
    const result = setStatus(makeEntry(), ended, 'completed', NOW)
    expect(result.progress).toBe(28)
    expect(result.startedAt).toBeNull()
    expect(result.finishedAt).toBeNull()
  })

  it('finishes a title being watched today, without guessing a missing start date', () => {
    const entry = makeEntry({ status: 'watching', progress: 20, startedAt: null })
    const result = setStatus(entry, ended, 'completed', NOW)
    expect(result.startedAt).toBeNull()
    expect(result.finishedAt).toBe(TODAY)
  })

  it('starts a planned title today when marking watching', () => {
    expect(setStatus(makeEntry(), ended, 'watching', NOW).startedAt).toBe(TODAY)
  })

  it('refuses to complete a series still being released', () => {
    const entry = makeEntry({ status: 'watching', progress: 28 })
    expect(() => setStatus(entry, ongoing, 'completed', NOW)).toThrow(RuleError)
  })

  it('leaves progress alone when completing a title with an unknown episode count', () => {
    const entry = makeEntry({ status: 'watching', progress: 40 })
    expect(setStatus(entry, unknownCount, 'completed', NOW).progress).toBe(40)
  })

  it('keeps existing dates when marking completed', () => {
    const entry = makeEntry({ status: 'watching', startedAt: '2026-02-02' })
    expect(setStatus(entry, ended, 'completed', NOW).startedAt).toBe('2026-02-02')
  })

  it('clears the finish date, and does not invent a start date, when reopening a completed title', () => {
    const entry = makeEntry({ status: 'completed', progress: 28, finishedAt: '2026-11-30' })
    const result = setStatus(entry, ended, 'watching', NOW)
    expect(result.startedAt).toBeNull()
    expect(result.finishedAt).toBeNull()
  })

  it('resets progress and dates when moving back to plan to watch', () => {
    const entry = makeEntry({
      status: 'dropped',
      progress: 5,
      startedAt: '2026-03-01',
    })
    const result = setStatus(entry, ended, 'planned', NOW)
    expect(result.progress).toBe(0)
    expect(result.startedAt).toBeNull()
    expect(result.finishedAt).toBeNull()
  })

  it('keeps progress and dates when dropping', () => {
    const entry = makeEntry({ status: 'watching', progress: 5, startedAt: '2026-03-01' })
    const result = setStatus(entry, ended, 'dropped', NOW)
    expect(result.status).toBe('dropped')
    expect(result.progress).toBe(5)
    expect(result.startedAt).toBe('2026-03-01')
  })

  it('returns a new entry, leaves the input unchanged and updates updatedAt', () => {
    const entry = makeEntry()
    const result = setStatus(entry, ended, 'watching', NOW)
    expect(result).not.toBe(entry)
    expect(entry).toEqual(makeEntry())
    expect(result.updatedAt).toBe(NOW.toISOString())
  })
})
