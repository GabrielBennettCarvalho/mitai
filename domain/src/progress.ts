import { toLocalDate } from './dates.ts'
import type { LibraryEntry, Status, Title } from './types.ts'

// The rules for progress and status. If you change one, update progress.test.ts too.
//
// setProgress(entry, title, progress, now)
//   1. `progress` must be a whole number >= 0, and <= the title's episodes when known.
//      Otherwise throw a RangeError.
//   2. The last episode of a title that has ended makes it Completed.
//   3. Anything above 0 makes a Plan to watch or Dropped title Watching.
//   4. A Completed title goes back to Watching when its progress changes to anything
//      but the last episode. This also covers a series that came back with new episodes.
//
// setStatus(entry, title, status, now)
//   - Completed: only for a title that has ended, otherwise throw a RangeError.
//     Progress becomes the last episode (when known); startedAt and finishedAt are
//     set to today if empty.
//   - Watching: startedAt set to today if empty; finishedAt cleared.
//   - Plan to watch: progress back to 0; startedAt and finishedAt cleared.
//   - Dropped: keeps progress and dates.
//
// Both functions:
//   - return a NEW entry and never change the one passed in (decision 0002),
//   - set updatedAt to now.

/** Episodes in the whole series, or null when unknown. */
export function totalEpisodes(title: Title): number | null {
  if (title.seasons.length === 0) return null
  return title.seasons.reduce((sum, season) => sum + season.episodes, 0)
}

export function setProgress(
  entry: LibraryEntry,
  title: Title,
  progress: number,
  now: Date,
): LibraryEntry {
  const total = totalEpisodes(title)
  if (!Number.isInteger(progress) || progress < 0 || (total !== null && progress > total)) {
    const range = total === null ? 'of 0 or more' : `from 0 to ${total}`
    throw new RangeError(`Progress must be a whole number ${range}`)
  }

  const status = statusAfterProgress(entry, title, progress)
  const updated = status === entry.status ? entry : setStatus(entry, title, status, now)
  return { ...updated, progress, updatedAt: now.toISOString() }
}

function statusAfterProgress(entry: LibraryEntry, title: Title, progress: number): Status {
  const total = totalEpisodes(title)
  if (title.ended && progress > 0 && progress === total) return 'completed'

  switch (entry.status) {
    case 'planned':
    case 'dropped':
      return progress > 0 ? 'watching' : entry.status
    case 'completed':
      // With no known total there is no last episode to fall short of.
      return total !== null && progress !== entry.progress ? 'watching' : 'completed'
    case 'watching':
      return 'watching'
  }
}

export function setStatus(
  entry: LibraryEntry,
  title: Title,
  status: Status,
  now: Date,
): LibraryEntry {
  const today = toLocalDate(now)
  const updated: LibraryEntry = { ...entry, status, updatedAt: now.toISOString() }

  switch (status) {
    case 'completed':
      if (!title.ended) {
        throw new RangeError('A title that is still being released cannot be Completed')
      }
      updated.progress = totalEpisodes(title) ?? entry.progress
      updated.startedAt ??= today
      updated.finishedAt ??= today
      break
    case 'watching':
      updated.startedAt ??= today
      updated.finishedAt = null
      break
    case 'planned':
      updated.progress = 0
      updated.startedAt = null
      updated.finishedAt = null
      break
    case 'dropped':
      break
    default:
      throw new Error(`Invalid status: ${status satisfies never}`)
  }
  return updated
}
