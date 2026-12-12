import { fileURLToPath } from 'node:url'
import { PGlite } from '@electric-sql/pglite'
import { drizzle } from 'drizzle-orm/pglite'
import { migrate } from 'drizzle-orm/pglite/migrator'
import * as schema from './schema.ts'

const migrationsFolder = fileURLToPath(new URL('../../migrations', import.meta.url))

/**
 * Opens the database and applies any migrations it's missing.
 * PGlite is Postgres running inside Node: no install needed. Without a folder it lives
 * in memory and disappears afterwards, which is what the tests want.
 */
export async function connect(folder?: string) {
  const db = drizzle({ client: new PGlite(folder), schema })
  await migrate(db, { migrationsFolder })
  return db
}

export type Database = Awaited<ReturnType<typeof connect>>
