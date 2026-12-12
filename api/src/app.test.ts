import type { MetadataSource, SearchResult, TitleData, TmdbRef } from '@mitai/domain'
import { sql } from 'drizzle-orm'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { createApp } from './app.ts'
import { connect } from './db/connect.ts'
import type { Database } from './db/connect.ts'
import type { LibraryItem } from './db/library.ts'
import { titles, users } from './db/schema.ts'
import { TmdbError } from './tmdb/TmdbSource.ts'

const ME = '00000000-0000-4000-8000-000000000001'
const SOMEONE_ELSE = '00000000-0000-4000-8000-000000000002'
const NOW = new Date('2026-12-12T10:00:00.000Z')

const frierenRef: TmdbRef = { type: 'tv', id: 209867 }

const frieren: TitleData = {
  tmdb: frierenRef,
  name: 'Frieren',
  otherNames: ['Sousou no Frieren'],
  mediaType: 'anime',
  posterUrl: null,
  seasons: [{ number: 1, name: 'Season 1', episodes: 38 }],
  ended: false,
}

// A movie with the same TMDB number as Frieren, which is allowed.
const sameNumberMovie: TitleData = {
  tmdb: { type: 'movie', id: 209867 },
  name: 'Some Movie',
  otherNames: [],
  mediaType: 'movie',
  posterUrl: null,
  seasons: [{ number: 1, name: 'Movie', episodes: 1 }],
  ended: true,
}

const searchResult: SearchResult = {
  tmdb: frierenRef,
  name: 'Frieren',
  mediaType: 'anime',
  year: 2023,
  posterUrl: null,
}

let db: Database
let metadata: { [K in keyof MetadataSource]: ReturnType<typeof vi.fn<MetadataSource[K]>> }

// Starting Postgres takes about a second, so all tests share one and empty it in between.
beforeAll(async () => {
  db = await connect()
})

beforeEach(async () => {
  await db.execute(sql`truncate ${titles}, ${users} cascade`)
  await db.insert(users).values([{ id: ME }, { id: SOMEONE_ELSE }])
  metadata = {
    search: vi.fn<MetadataSource['search']>(async () => [searchResult]),
    fetchTitle: vi.fn<MetadataSource['fetchTitle']>(
      async (ref) =>
        [frieren, sameNumberMovie].find(
          ({ tmdb }) => tmdb.type === ref.type && tmdb.id === ref.id,
        ) ?? null,
    ),
  }
})

function appFor(userId: string, now = NOW) {
  return createApp({ db, metadata, userId, now: () => now })
}

function add(body: unknown, userId = ME, now = NOW) {
  return appFor(userId, now).request('/library', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
}

async function library(userId = ME): Promise<LibraryItem[]> {
  const response = await appFor(userId).request('/library')
  return (await response.json()) as LibraryItem[]
}

describe('GET /search', () => {
  it('returns what TMDB found', async () => {
    const response = await appFor(ME).request('/search?q=%20frieren%20')
    expect(response.status).toBe(200)
    expect(await response.json()).toEqual([searchResult])
    expect(metadata.search).toHaveBeenCalledWith('frieren')
  })

  it.each(['/search', '/search?q=', '/search?q=%20%20'])('refuses %s', async (path) => {
    expect((await appFor(ME).request(path)).status).toBe(400)
    expect(metadata.search).not.toHaveBeenCalled()
  })

  it('answers 502 when TMDB is down, without leaking details', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    metadata.search.mockRejectedValue(new TmdbError('TMDB answered 401'))
    const response = await appFor(ME).request('/search?q=frieren')
    expect(response.status).toBe(502)
    expect(await response.text()).not.toContain('401')
  })
})

describe('POST /library', () => {
  it('adds a title as Plan to watch', async () => {
    const response = await add(frierenRef)
    expect(response.status).toBe(201)

    const { entry, title } = (await response.json()) as LibraryItem
    expect(title).toEqual({ ...frieren, id: expect.any(String) })
    expect(entry).toEqual({
      userId: ME,
      titleId: title.id,
      status: 'planned',
      progress: 0,
      score: null,
      notes: '',
      startedAt: null,
      finishedAt: null,
      addedAt: NOW.toISOString(),
      updatedAt: NOW.toISOString(),
    })
  })

  it('returns the existing entry, unchanged, when added twice', async () => {
    const first = await (await add(frierenRef)).json()
    const again = await add(frierenRef, ME, new Date('2027-01-01T00:00:00.000Z'))
    expect(again.status).toBe(200)
    expect(await again.json()).toEqual(first)
    expect(await library()).toHaveLength(1)
  })

  it('adds it once when two requests arrive together', async () => {
    const responses = await Promise.all([add(frierenRef), add(frierenRef)])
    expect(responses.map((response) => response.status).sort()).toEqual([200, 201])
    expect(await db.select().from(titles)).toHaveLength(1)
    expect(await library()).toHaveLength(1)
  })

  it('shares one catalogue title between users and asks TMDB only once', async () => {
    await add(frierenRef, ME)
    await add(frierenRef, SOMEONE_ELSE)
    expect(await db.select().from(titles)).toHaveLength(1)
    expect(metadata.fetchTitle).toHaveBeenCalledTimes(1)
  })

  it('keeps a series and a movie with the same TMDB number apart', async () => {
    await add(frierenRef)
    await add({ type: 'movie', id: 209867 })
    expect((await library()).map((item) => item.title.name).sort()).toEqual([
      'Frieren',
      'Some Movie',
    ])
  })

  it('ignores any title details the client sends', async () => {
    const response = await add({ ...frierenRef, name: 'Nonsense', ended: true })
    const { title } = (await response.json()) as LibraryItem
    expect(title.name).toBe('Frieren')
    expect(title.ended).toBe(false)
  })

  it('answers 404 when TMDB has no such title, and saves nothing', async () => {
    expect((await add({ type: 'tv', id: 999 })).status).toBe(404)
    expect(await library()).toEqual([])
  })

  it.each([
    {},
    { type: 'tv' },
    { type: 'person', id: 1 },
    { type: 'tv', id: '209867' },
    { type: 'tv', id: -1 },
    { type: 'tv', id: 1.5 },
    { type: 'tv', id: 3_000_000_000 },
    null,
  ])('refuses %j', async (body) => {
    expect((await add(body)).status).toBe(400)
    expect(metadata.fetchTitle).not.toHaveBeenCalled()
  })

  it('refuses a body that is not JSON', async () => {
    const response = await appFor(ME).request('/library', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: 'not json',
    })
    expect(response.status).toBe(400)
  })
})

describe('GET /library', () => {
  it('is empty at first', async () => {
    expect(await library()).toEqual([])
  })

  it("never shows another user's entries", async () => {
    await add(frierenRef, SOMEONE_ELSE)
    expect(await library(ME)).toEqual([])
    expect(await library(SOMEONE_ELSE)).toHaveLength(1)
  })

  it('puts the most recently updated first', async () => {
    await add(frierenRef, ME, new Date('2026-12-01T00:00:00.000Z'))
    await add({ type: 'movie', id: 209867 }, ME, new Date('2026-12-05T00:00:00.000Z'))
    expect((await library()).map((item) => item.title.name)).toEqual(['Some Movie', 'Frieren'])
  })
})
