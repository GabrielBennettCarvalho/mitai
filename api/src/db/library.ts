import type { LibraryEntry, Title } from '@mitai/domain'
import { and, asc, desc, eq, inArray } from 'drizzle-orm'
import type { Database } from './connect.ts'
import { libraryEntries, seasons, titleNames, titles } from './schema.ts'

/** What a user recorded, together with the title it's about. */
export interface LibraryItem {
  entry: LibraryEntry
  title: Title
}

/** Adds an entry unless the user already has that title. Says whether it was added. */
export async function addEntry(db: Database, entry: LibraryEntry): Promise<boolean> {
  const added = await db
    .insert(libraryEntries)
    .values({ ...entry, addedAt: new Date(entry.addedAt), updatedAt: new Date(entry.updatedAt) })
    .onConflictDoNothing()
    .returning({ titleId: libraryEntries.titleId })
  return added.length > 0
}

/** One user's library, most recently updated first. */
export async function listLibrary(db: Database, userId: string): Promise<LibraryItem[]> {
  return readItems(db, userId)
}

export async function findItem(
  db: Database,
  userId: string,
  titleId: string,
): Promise<LibraryItem | null> {
  const [item] = await readItems(db, userId, titleId)
  return item ?? null
}

async function readItems(db: Database, userId: string, titleId?: string): Promise<LibraryItem[]> {
  const rows = await db
    .select({ entry: libraryEntries, title: titles })
    .from(libraryEntries)
    .innerJoin(titles, eq(titles.id, libraryEntries.titleId))
    .where(
      and(
        eq(libraryEntries.userId, userId),
        titleId === undefined ? undefined : eq(libraryEntries.titleId, titleId),
      ),
    )
    .orderBy(desc(libraryEntries.updatedAt), asc(titles.name))
  if (rows.length === 0) return []

  // Names and seasons for all the titles at once, not one query per title.
  const titleIds = rows.map((row) => row.title.id)
  const [nameRows, seasonRows] = await Promise.all([
    db.select().from(titleNames).where(inArray(titleNames.titleId, titleIds)),
    db
      .select()
      .from(seasons)
      .where(inArray(seasons.titleId, titleIds))
      .orderBy(asc(seasons.number)),
  ])

  return rows.map(({ entry, title }) => ({
    entry: {
      ...entry,
      addedAt: entry.addedAt.toISOString(),
      updatedAt: entry.updatedAt.toISOString(),
    },
    title: {
      id: title.id,
      name: title.name,
      otherNames: nameRows.filter((row) => row.titleId === title.id).map((row) => row.name),
      mediaType: title.mediaType,
      posterUrl: title.posterUrl,
      seasons: seasonRows
        .filter((row) => row.titleId === title.id)
        .map(({ number, name, episodes }) => ({ number, name, episodes })),
      ended: title.ended,
      tmdb:
        title.tmdbType !== null && title.tmdbId !== null
          ? { type: title.tmdbType, id: title.tmdbId }
          : null,
    },
  }))
}
