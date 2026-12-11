import type { Entry, Status } from './types'

// EXERCISE 1: implement setProgress and setStatus so that progress.test.ts passes.
//
// Rules (proposed: change them if you disagree, but update the tests too):
//
// setProgress(entry, progress, now)
//   1. `progress` must be a whole number >= 0, and <= totalEpisodes when that is known.
//      Otherwise throw a RangeError.
//   2. Progress above 0 on a Plan to watch or Dropped title makes it Watching,
//      and sets startedAt to today if it was empty.
//   3. Reaching totalEpisodes (when known) makes it Completed, and sets finishedAt
//      to today if it was empty.
//   4. Going below totalEpisodes on a Completed title makes it Watching again
//      and clears finishedAt.
//
// setStatus(entry, status, now)
//   - Completed: progress becomes totalEpisodes (when known); startedAt and
//     finishedAt are set to today if empty.
//   - Watching: startedAt set to today if empty; finishedAt cleared.
//   - Plan to watch: progress back to 0; startedAt and finishedAt cleared.
//   - Dropped: keeps progress and dates.
//
// Both functions:
//   - return a NEW entry and never change the one passed in (decision 0002),
//   - set updatedAt to now.toISOString(),
//   - use toLocalDate(now) from './dates' for "today".

// The _ prefix marks a parameter as unused (so lint and tsc allow it). Drop it when you use them.

export function setProgress(_entry: Entry, _progress: number, _now: Date): Entry {
  throw new Error('TODO: exercise 1')
}

export function setStatus(_entry: Entry, _status: Status, _now: Date): Entry {
  throw new Error('TODO: exercise 1')
}
