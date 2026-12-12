import { toLocalDate } from './dates.ts'
import type { LibraryEntry, Status, Title } from './types.ts'

/** A change the rules don't allow. The message can be shown to the user. */
export class RuleError extends RangeError {}

// The rules for progress, status and dates. If you change one, update progress.test.ts too.
//
// Status
//   - The last episode of a title that has ended makes it Completed.
//   - Anything above 0 makes a Plan to watch or Dropped title Watching.
//   - A Completed title goes back to Watching when its progress changes to anything but
//     the last episode. This also covers a series that came back with new episodes.
//   - Completed can only be chosen for a title that has ended. It sets progress to the
//     last episode, when known. Plan to watch sets progress back to 0.
//
// Dates are only filled in when we know them: while the user is following along. A wrong
// date looks just like a right one, so anything else stays empty for the user to fill in.
//   - Started: today, when moving to Watching or watching the next episode of a title in
//     Plan to watch or Dropped. Jumping ahead ("I'm on episode 30") isn't starting today.
//   - Finished: today, when a title being watched is Completed, or when the next episode
//     is the last one. Going straight from Plan to watch to Completed leaves it empty.
//   - Dates that are already there are kept. Watching clears Finished, and Plan to watch
//     clears both.
//
// The functions return a NEW entry and never change the one passed in (decision 0002).
// Anything not allowed throws a RuleError.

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
    throw new RuleError(`Progress must be a whole number ${range}.`)
  }

  const status = statusAfterProgress(entry, title, progress)
  const isNextEpisode = progress === entry.progress + 1
  return {
    ...entry,
    status,
    progress,
    ...datesAfter(entry, status, isNextEpisode, now),
    updatedAt: now.toISOString(),
  }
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
  if (status === 'completed' && !title.ended) {
    throw new RuleError("A title that's still being released can't be Completed.")
  }
  return {
    ...entry,
    status,
    progress: progressAfterStatus(entry, title, status),
    ...datesAfter(entry, status, status === 'watching', now),
    updatedAt: now.toISOString(),
  }
}

function progressAfterStatus(entry: LibraryEntry, title: Title, status: Status): number {
  if (status === 'planned') return 0
  if (status === 'completed') return totalEpisodes(title) ?? entry.progress
  return entry.progress
}

/** `watchingNow` is whether the change means the user is watching today. */
function datesAfter(
  entry: LibraryEntry,
  status: Status,
  watchingNow: boolean,
  now: Date,
): Pick<LibraryEntry, 'startedAt' | 'finishedAt'> {
  if (status === 'planned') return { startedAt: null, finishedAt: null }

  const today = toLocalDate(now)
  const isStarting = watchingNow && (entry.status === 'planned' || entry.status === 'dropped')
  const startedAt = entry.startedAt ?? (isStarting ? today : null)
  if (status === 'watching') return { startedAt, finishedAt: null }

  const isFinishing = status === 'completed' && (watchingNow || entry.status === 'watching')
  return { startedAt, finishedAt: entry.finishedAt ?? (isFinishing ? today : null) }
}
