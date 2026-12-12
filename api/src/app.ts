import { newEntry } from '@mitai/domain'
import type { MetadataSource, TmdbRef } from '@mitai/domain'
import { Hono } from 'hono'
import { HTTPException } from 'hono/http-exception'
import { validator } from 'hono/validator'
import { findTitleId, saveTitle } from './db/catalogue.ts'
import type { Database } from './db/connect.ts'
import { addEntry, findItem, listLibrary } from './db/library.ts'
import { TmdbError } from './tmdb/TmdbSource.ts'

interface Dependencies {
  db: Database
  metadata: MetadataSource
  /** Who is making the request. TODO: read it from the login once there is one (decision 0004). */
  userId: string
  now?: () => Date
}

/** The whole API. Everything it needs is passed in, so tests can use a fake TMDB. */
export function createApp({ db, metadata, userId, now = () => new Date() }: Dependencies) {
  const app = new Hono()

  app.onError((error, c) => {
    if (error instanceof HTTPException) return c.json({ error: error.message }, error.status)
    console.error(error)
    if (error instanceof TmdbError) {
      return c.json({ error: "TMDB isn't answering. Try again in a moment." }, 502)
    }
    return c.json({ error: 'Something went wrong on our side.' }, 500)
  })

  return app
    .get('/search', async (c) => {
      const query = c.req.query('q')?.trim()
      if (!query) return c.json({ error: 'Say what to search for, like /search?q=frieren' }, 400)
      return c.json(await metadata.search(query), 200)
    })
    .get('/library', async (c) => c.json(await listLibrary(db, userId), 200))
    .post('/library', validator('json', parseTmdbRef), async (c) => {
      // The client only says which title. Its name and episodes come from TMDB, because
      // the catalogue is shared and nobody should be able to write nonsense into it.
      const ref = c.req.valid('json')

      let titleId = await findTitleId(db, ref)
      if (!titleId) {
        const title = await metadata.fetchTitle(ref)
        if (!title) return c.json({ error: "TMDB doesn't have that title." }, 404)
        titleId = await saveTitle(db, title, now())
      }

      const added = await addEntry(db, newEntry(userId, titleId, now()))
      const item = await findItem(db, userId, titleId)
      if (!item) throw new Error('The entry was neither added nor found')
      return c.json(item, added ? 201 : 200)
    })
}

const MAX_POSTGRES_INTEGER = 2_147_483_647

function parseTmdbRef(body: unknown): TmdbRef {
  if (typeof body === 'object' && body !== null && 'type' in body && 'id' in body) {
    const { type, id } = body
    const validType = type === 'tv' || type === 'movie'
    const validId =
      typeof id === 'number' && Number.isInteger(id) && id > 0 && id <= MAX_POSTGRES_INTEGER
    if (validType && validId) return { type, id }
  }
  throw new HTTPException(400, { message: 'Send a type ("tv" or "movie") and a TMDB id.' })
}
