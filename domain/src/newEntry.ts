import type { LibraryEntry } from './types.ts'

/** The entry a user gets when they add a title: Plan to watch, nothing seen yet. */
export function newEntry(userId: string, titleId: string, now: Date): LibraryEntry {
  return {
    userId,
    titleId,
    status: 'planned',
    progress: 0,
    score: null,
    notes: '',
    startedAt: null,
    finishedAt: null,
    addedAt: now.toISOString(),
    updatedAt: now.toISOString(),
  }
}
