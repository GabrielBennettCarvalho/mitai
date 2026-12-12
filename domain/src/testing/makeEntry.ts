import type { LibraryEntry } from '../types.ts'

/** A valid library entry for tests. Pass only the fields the test cares about. */
export function makeEntry(overrides: Partial<LibraryEntry> = {}): LibraryEntry {
  return {
    userId: 'u1',
    titleId: 't1',
    status: 'planned',
    progress: 0,
    score: null,
    notes: '',
    startedAt: null,
    finishedAt: null,
    addedAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  }
}
