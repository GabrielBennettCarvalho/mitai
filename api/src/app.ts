import { newEntry, RuleError } from '@mitai/domain'
import type { MetadataSource } from '@mitai/domain'
import { Hono } from 'hono'
import { HTTPException } from 'hono/http-exception'
import { validator } from 'hono/validator'
import { findTitleId, saveTitle } from './db/catalogue.ts'
import type { Database } from './db/connect.ts'
import { addEntry, changeEntry, findItem, listLibrary, removeEntry } from './db/library.ts'
import { isUuid, parseEntryChange, parseTmdbRef } from './requests.ts'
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
    if (error instanceof RuleError) return c.json({ error: error.message }, 409)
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
    .patch('/library/:titleId', validator('json', parseEntryChange), async (c) => {
      // TODO: "today" uses this computer's time zone. Once the API runs on a server, the site
      // must send the user's date, or late evenings land on the wrong day.
      const titleId = c.req.param('titleId')
      const item = isUuid(titleId)
        ? await changeEntry(db, userId, titleId, c.req.valid('json'), now())
        : null
      return item ? c.json(item, 200) : c.json(NOT_IN_LIBRARY, 404)
    })
    .delete('/library/:titleId', async (c) => {
      const titleId = c.req.param('titleId')
      const removed = isUuid(titleId) && (await removeEntry(db, userId, titleId))
      return removed ? c.body(null, 204) : c.json(NOT_IN_LIBRARY, 404)
    })
}

const NOT_IN_LIBRARY = { error: "That title isn't in your library." }
