import { applyChange } from '@mitai/domain'
import type { EntryChange, LibraryEntry, LibraryItem } from '@mitai/domain'
import { and, asc, desc, eq, inArray } from 'drizzle-orm'
import type { Database } from './connect.ts'
import { libraryEntries, progressHistory, seasons, titleNames, titles } from './schema.ts'

/** The database itself, or a transaction on it. */
type Reader = Pick<Database, 'select'>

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
  db: Reader,
  userId: string,
  titleId: string,
): Promise<LibraryItem | null> {
  const [item] = await readItems(db, userId, titleId)
  return item ?? null
}

/** Applies a change by the rules and saves the result. Null when the user doesn't have the title. */
export async function changeEntry(
  db: Database,
  userId: string,
  titleId: string,
  change: EntryChange,
  now: Date,
): Promise<LibraryItem | null> {
  return db.transaction(async (tx) => {
    const isThisEntry = and(eq(libraryEntries.userId, userId), eq(libraryEntries.titleId, titleId))
    // Lock the row, so two changes at once can't both start from the same old progress.
    await tx.select().from(libraryEntries).where(isThisEntry).for('update')
    const item = await findItem(tx, userId, titleId)
    if (!item) return null

    const entry = applyChange(item.entry, item.title, change, now)
    await tx
      .update(libraryEntries)
      .set({
        status: entry.status,
        progress: entry.progress,
        startedAt: entry.startedAt,
        finishedAt: entry.finishedAt,
        updatedAt: now,
      })
      .where(isThisEntry)
    if (entry.progress !== item.entry.progress) {
      await tx.insert(progressHistory).values({
        userId,
        titleId,
        fromProgress: item.entry.progress,
        toProgress: entry.progress,
        cause: 'status' in change ? 'status' : 'episodes',
        changedAt: now,
      })
    }
    return { entry, title: item.title }
  })
}

/** Removes the entry and its history. The title stays in the catalogue, which is shared. */
export async function removeEntry(db: Database, userId: string, titleId: string): Promise<boolean> {
  const removed = await db
    .delete(libraryEntries)
    .where(and(eq(libraryEntries.userId, userId), eq(libraryEntries.titleId, titleId)))
    .returning({ titleId: libraryEntries.titleId })
  return removed.length > 0
}

async function readItems(db: Reader, userId: string, titleId?: string): Promise<LibraryItem[]> {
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
      originalName: title.originalName,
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
