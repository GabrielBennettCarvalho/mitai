import { toLocalDate } from './dates';
import type { Entry, Status } from './types'

// The rules for progress and status. If you change one, update progress.test.ts too.
//
// setProgress(entry, progress, now)
//   1. `progress` must be a whole number >= 0, and <= totalEpisodes when that is known.
//      Otherwise throw a RangeError.
//   2. Progress above 0 on a Plan to watch or Dropped title makes it Watching,
//      and sets startedAt to today if it was empty.
//   3. Reaching totalEpisodes (when known) makes it Completed, and sets startedAt
//      and finishedAt to today if they were empty.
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


export function setProgress(entry: Entry, progress: number, now: Date): Entry {
  
  let newEntry: Entry = {...entry} 
  if (!Number.isInteger(progress) || progress < 0 || (entry.totalEpisodes !== null && progress > entry.totalEpisodes)) {
      throw new RangeError('Progress must be a whole number between 0 and total number of episodes')
  }

  if (progress > 0 ) {
    if (newEntry.status === 'planned' || newEntry.status === 'dropped' )  {
      newEntry = setStatus(entry, 'watching', now)
    }

  }
  if (entry.totalEpisodes !== null) {
    if (progress === entry.totalEpisodes) {
      newEntry = setStatus(entry, 'completed', now)
    }
    else if (progress < entry.totalEpisodes && entry.status === 'completed') {
      newEntry = setStatus(entry, 'watching', now)
    }
  }
  newEntry.updatedAt = now.toISOString()
  newEntry.progress = progress

  return newEntry
}

export function setStatus(entry: Entry, status: Status, now: Date): Entry {
  const newEntry: Entry = {...entry}
  newEntry.status = status
  switch(status) {
    case 'completed': 
      newEntry.progress = entry.totalEpisodes ?? newEntry.progress
      newEntry.startedAt = newEntry.startedAt ?? toLocalDate(now)
      newEntry.finishedAt = newEntry.finishedAt ?? toLocalDate(now)
      break
    case 'watching': 
      newEntry.startedAt = newEntry.startedAt ?? toLocalDate(now)
      newEntry.finishedAt = null
      break
    case 'planned':
      newEntry.progress = 0
      newEntry.startedAt = null
      newEntry.finishedAt = null
      break
    case 'dropped': 
      break
    default:
      throw new Error(`Invalid status: ${status satisfies never}`)
  }
  newEntry.updatedAt = now.toISOString()
  return newEntry
}
