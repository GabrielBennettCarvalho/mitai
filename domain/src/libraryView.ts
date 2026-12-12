import type { LibraryItem, MediaType, Status } from './types.ts'

export interface LibraryFilter {
  /** Null means any status. */
  status: Status | null
  /** Null means any type. */
  mediaType: MediaType | null
  query: string
}

export type LibrarySort = 'added' | 'title'

/** Keeps the items that match every condition, in the order they came. */
export function filterLibrary(items: readonly LibraryItem[], filter: LibraryFilter): LibraryItem[] {
  const query = simplify(filter.query.trim())
  return items.filter(
    ({ entry, title }) =>
      (filter.status === null || entry.status === filter.status) &&
      (filter.mediaType === null || title.mediaType === filter.mediaType) &&
      // Every known name counts, so "shingeki" finds Attack on Titan.
      [title.name, ...title.otherNames].some((name) => simplify(name).includes(query)),
  )
}

/** Returns a new, sorted array. Newest first for 'added', A to Z for 'title'. */
export function sortLibrary(items: readonly LibraryItem[], sort: LibrarySort): LibraryItem[] {
  const byTitle = (a: LibraryItem, b: LibraryItem) => collator.compare(a.title.name, b.title.name)
  if (sort === 'title') return [...items].sort(byTitle)
  return [...items].sort(
    (a, b) => Date.parse(b.entry.addedAt) - Date.parse(a.entry.addedAt) || byTitle(a, b),
  )
}

// `numeric` puts "Part 2" before "Part 10".
const collator = new Intl.Collator('en', { numeric: true, sensitivity: 'base' })

/** Lower case and without Latin accents, so "pokemon" finds "Pokémon". */
function simplify(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
}
