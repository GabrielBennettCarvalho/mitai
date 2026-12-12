import type { TitleData, TmdbRef } from '@mitai/domain'
import { and, eq } from 'drizzle-orm'
import type { Database } from './connect.ts'
import { seasons, titleNames, titles } from './schema.ts'

/** The id of a title already in the catalogue, or null. */
export async function findTitleId(db: Pick<Database, 'select'>, ref: TmdbRef): Promise<string | null> {
  const [row] = await db
    .select({ id: titles.id })
    .from(titles)
    .where(and(eq(titles.tmdbType, ref.type), eq(titles.tmdbId, ref.id)))
  return row?.id ?? null
}

/** Saves a title and returns its id. If someone else just saved it, returns theirs. */
export async function saveTitle(db: Database, title: TitleData, now: Date): Promise<string> {
  // All or nothing: a title must never be left without its seasons.
  return db.transaction(async (tx) => {
    const [created] = await tx
      .insert(titles)
      .values({
        name: title.name,
        originalName: title.originalName,
        mediaType: title.mediaType,
        posterUrl: title.posterUrl,
        ended: title.ended,
        tmdbType: title.tmdb.type,
        tmdbId: title.tmdb.id,
        refreshedAt: now,
      })
      .onConflictDoNothing({ target: [titles.tmdbType, titles.tmdbId] })
      .returning({ id: titles.id })

    if (!created) {
      const existing = await findTitleId(tx, title.tmdb)
      if (!existing) throw new Error('The title was neither saved nor found')
      return existing
    }

    const titleId = created.id
    if (title.otherNames.length > 0) {
      await tx.insert(titleNames).values(title.otherNames.map((name) => ({ titleId, name })))
    }
    if (title.seasons.length > 0) {
      await tx.insert(seasons).values(title.seasons.map((season) => ({ titleId, ...season })))
    }
    return titleId
  })
}
