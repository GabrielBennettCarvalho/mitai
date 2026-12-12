import { mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { serve } from '@hono/node-server'
import { createApp } from './app.ts'
import { connect } from './db/connect.ts'
import { users } from './db/schema.ts'
import { TmdbSource } from './tmdb/TmdbSource.ts'

// TODO: replace with real accounts before this runs anywhere but localhost (decision 0004).
const LOCAL_USER_ID = '00000000-0000-4000-8000-000000000001'

const token = process.env.TMDB_TOKEN
if (!token) {
  console.warn('TMDB_TOKEN is empty in api/.env, so searching and adding titles will fail.')
}

const dataFolder = fileURLToPath(new URL('../.data/postgres', import.meta.url))
await mkdir(dataFolder, { recursive: true })
const db = await connect(dataFolder)
await db.insert(users).values({ id: LOCAL_USER_ID }).onConflictDoNothing()

const app = createApp({ db, metadata: new TmdbSource(token ?? ''), userId: LOCAL_USER_ID })

// 127.0.0.1 means only this computer can reach it. There is no login yet.
serve({ fetch: app.fetch, hostname: '127.0.0.1', port: 3000 }, ({ port }) => {
  console.log(`API ready on http://127.0.0.1:${port}`)
})
