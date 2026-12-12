import type { Entry } from '../types'

/** A valid entry for tests. Pass only the fields the test cares about. */
export function makeEntry(overrides: Partial<Entry> = {}): Entry {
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
