import { isLocalDate } from './dates.ts'
import { RuleError, setProgress, setStatus } from './progress.ts'
import type { LibraryEntry, LocalDate, Status, Title } from './types.ts'

/** One thing a user can change about a title in their library. */
export type EntryChange = { status: Status } | { progress: number } | EntryDates

export interface EntryDates {
  startedAt: LocalDate | null
  finishedAt: LocalDate | null
}

/** Applies a change by the rules. The site uses it to show the result before the API answers. */
export function applyChange(
  entry: LibraryEntry,
  title: Title,
  change: EntryChange,
  now: Date,
): LibraryEntry {
  if ('status' in change) return setStatus(entry, title, change.status, now)
  if ('progress' in change) return setProgress(entry, title, change.progress, now)
  return setDates(entry, change, now)
}

function setDates(entry: LibraryEntry, { startedAt, finishedAt }: EntryDates, now: Date): LibraryEntry {
  for (const date of [startedAt, finishedAt]) {
    if (date !== null && !isLocalDate(date)) throw new RuleError("That date doesn't exist.")
  }
  if (entry.status === 'planned' && (startedAt !== null || finishedAt !== null)) {
    throw new RuleError("A title in Plan to watch hasn't been started yet.")
  }
  if (entry.status !== 'completed' && finishedAt !== null) {
    throw new RuleError('Only a Completed title has a finish date.')
  }
  // These are 'YYYY-MM-DD', so alphabetical order is also date order.
  if (startedAt !== null && finishedAt !== null && finishedAt < startedAt) {
    throw new RuleError("The finish date can't be before the start date.")
  }
  return { ...entry, startedAt, finishedAt, updatedAt: now.toISOString() }
}
