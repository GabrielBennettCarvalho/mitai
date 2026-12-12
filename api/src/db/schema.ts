import type { MediaType, Status, TmdbRef } from '@mitai/domain'
import { sql } from 'drizzle-orm'
import {
  boolean,
  check,
  date,
  foreignKey,
  index,
  integer,
  pgTable,
  primaryKey,
  text,
  timestamp,
  unique,
  uuid,
} from 'drizzle-orm/pg-core'

// Two groups of tables (decision 0004): the catalogue, shared by everyone and refreshed
// from TMDB, and the library, which belongs to one user and is never touched by a refresh.

const instant = (name: string) => timestamp(name, { withTimezone: true, precision: 3 })

// --- Catalogue ---

export const titles = pgTable(
  'titles',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    name: text('name').notNull(),
    originalName: text('original_name'),
    mediaType: text('media_type').$type<MediaType>().notNull(),
    posterUrl: text('poster_url'),
    ended: boolean('ended').notNull(),
    // Both null for titles added by hand.
    tmdbType: text('tmdb_type').$type<TmdbRef['type']>(),
    tmdbId: integer('tmdb_id'),
    refreshedAt: instant('refreshed_at').notNull(),
  },
  (table) => [
    // A movie and a series can share the same TMDB number, so the type is part of the key.
    unique('titles_tmdb_unique').on(table.tmdbType, table.tmdbId),
  ],
)

export const titleNames = pgTable(
  'title_names',
  {
    titleId: uuid('title_id')
      .notNull()
      .references(() => titles.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
  },
  (table) => [primaryKey({ columns: [table.titleId, table.name] })],
)

export const seasons = pgTable(
  'seasons',
  {
    titleId: uuid('title_id')
      .notNull()
      .references(() => titles.id, { onDelete: 'cascade' }),
    number: integer('number').notNull(),
    name: text('name').notNull(),
    episodes: integer('episodes').notNull(),
  },
  (table) => [primaryKey({ columns: [table.titleId, table.number] })],
)

// --- Library ---

export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
})

export const libraryEntries = pgTable(
  'library_entries',
  {
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    // No cascade: deleting a catalogue title must never delete what a user recorded.
    titleId: uuid('title_id')
      .notNull()
      .references(() => titles.id),
    status: text('status').$type<Status>().notNull(),
    progress: integer('progress').notNull(),
    score: integer('score'),
    notes: text('notes').notNull(),
    startedAt: date('started_at'),
    finishedAt: date('finished_at'),
    addedAt: instant('added_at').notNull(),
    updatedAt: instant('updated_at').notNull(),
  },
  (table) => [
    // One entry per user and title.
    primaryKey({ columns: [table.userId, table.titleId] }),
    check('progress_not_negative', sql`${table.progress} >= 0`),
    check('score_from_1_to_10', sql`${table.score} between 1 and 10`),
  ],
)

/** One row each time progress changes. Entries only hold the current total, and what isn't
 * recorded when it happens can't be recovered later (decision 0004). */
export const progressHistory = pgTable(
  'progress_history',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id').notNull(),
    titleId: uuid('title_id').notNull(),
    fromProgress: integer('from_progress').notNull(),
    toProgress: integer('to_progress').notNull(),
    // Marking a series Completed can jump 28 episodes at once. A chart of episodes per
    // day needs to tell that apart from watching 28 episodes in a day.
    cause: text('cause').$type<'status' | 'episodes'>().notNull(),
    changedAt: instant('changed_at').notNull(),
  },
  (table) => [
    foreignKey({
      columns: [table.userId, table.titleId],
      foreignColumns: [libraryEntries.userId, libraryEntries.titleId],
    }).onDelete('cascade'),
    index('progress_history_by_user').on(table.userId, table.changedAt),
  ],
)
