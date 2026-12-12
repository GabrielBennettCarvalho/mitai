import { describe, expect, it, vi } from 'vitest'
import { TmdbError, TmdbSource } from './TmdbSource.ts'

/** A TmdbSource whose network always gives this answer, and the fetch it used. */
function tmdbAnswering(body: unknown, status = 200) {
  const fetchFn = vi.fn<typeof fetch>(async () => Response.json(body, { status }))
  return { source: new TmdbSource('test-token', fetchFn), fetchFn }
}

const frieren = {
  id: 209867,
  name: "Frieren: Beyond Journey's End",
  original_name: '葬送のフリーレン',
  original_language: 'ja',
  genres: [{ id: 16 }, { id: 18 }],
  status: 'Returning Series',
  poster_path: '/frieren.jpg',
  seasons: [
    { season_number: 0, name: 'Specials', episode_count: 26 },
    { season_number: 1, name: 'Season 1', episode_count: 38 },
  ],
  alternative_titles: { results: [{ title: 'Sousou no Frieren' }] },
  translations: {
    translations: [
      { data: { name: 'Frieren e a Jornada para o Além' } },
      { data: { name: '' } },
      { data: { name: 'Sousou no Frieren' } },
      { data: { name: "Frieren: Beyond Journey's End" } },
    ],
  },
}

const arrival = {
  id: 329865,
  title: 'Arrival',
  original_title: 'Arrival',
  original_language: 'en',
  genres: [{ id: 878 }],
  status: 'Released',
  poster_path: null,
  alternative_titles: { titles: [{ title: 'Story of Your Life' }] },
  translations: { translations: [{ data: { title: 'O Primeiro Encontro' } }] },
}

describe('search', () => {
  it('turns series and movies into results and leaves people out', async () => {
    const { source } = tmdbAnswering({
      results: [
        {
          id: 209867,
          media_type: 'tv',
          name: 'Frieren',
          original_name: '葬送のフリーレン',
          original_language: 'ja',
          genre_ids: [16],
          first_air_date: '2023-09-29',
          poster_path: '/frieren.jpg',
        },
        { id: 1, media_type: 'person', name: 'Someone' },
        { id: 329865, media_type: 'movie', title: 'Arrival', original_language: 'en', release_date: '' },
      ],
    })

    expect(await source.search('x')).toEqual([
      {
        tmdb: { type: 'tv', id: 209867 },
        name: 'Frieren',
        originalName: '葬送のフリーレン',
        mediaType: 'anime',
        year: 2023,
        posterUrl: 'https://image.tmdb.org/t/p/w342/frieren.jpg',
      },
      {
        tmdb: { type: 'movie', id: 329865 },
        name: 'Arrival',
        originalName: null,
        mediaType: 'movie',
        year: null,
        posterUrl: null,
      },
    ])
  })

  it('sends the query safely encoded and the token in a header, not in the URL', async () => {
    const { source, fetchFn } = tmdbAnswering({ results: [] })
    await source.search('進撃 & friends')

    const [url, options] = fetchFn.mock.calls[0]!
    expect(new URL(String(url)).searchParams.get('query')).toBe('進撃 & friends')
    expect(String(url)).not.toContain('test-token')
    expect(new Headers(options?.headers).get('Authorization')).toBe('Bearer test-token')
  })
})

describe('fetchTitle', () => {
  it('reads a series, without its specials', async () => {
    const { source } = tmdbAnswering(frieren)
    const title = await source.fetchTitle({ type: 'tv', id: 209867 })

    expect(title).toMatchObject({
      tmdb: { type: 'tv', id: 209867 },
      name: "Frieren: Beyond Journey's End",
      originalName: '葬送のフリーレン',
      mediaType: 'anime',
      ended: false,
      seasons: [{ number: 1, name: 'Season 1', episodes: 38 }],
    })
  })

  it('collects every other name once, without blanks or the main name', async () => {
    const { source } = tmdbAnswering(frieren)
    const title = await source.fetchTitle({ type: 'tv', id: 209867 })

    expect(title?.otherNames).toEqual([
      '葬送のフリーレン',
      'Sousou no Frieren',
      'Frieren e a Jornada para o Além',
    ])
  })

  it('has no original name when only the capitals differ', async () => {
    const { source } = tmdbAnswering({ ...frieren, name: 'Bleach', original_name: 'BLEACH' })
    expect((await source.fetchTitle({ type: 'tv', id: 30984 }))?.originalName).toBeNull()
  })

  it('reads a movie as one season with one episode', async () => {
    const { source } = tmdbAnswering(arrival)
    const title = await source.fetchTitle({ type: 'movie', id: 329865 })

    expect(title).toMatchObject({
      name: 'Arrival',
      originalName: null,
      otherNames: ['Story of Your Life', 'O Primeiro Encontro'],
      mediaType: 'movie',
      ended: true,
      seasons: [{ number: 1, episodes: 1 }],
    })
  })

  it.each([
    ['Ended', true],
    ['Canceled', true],
    ['Returning Series', false],
    ['In Production', false],
  ])('reads the status %s as ended: %s', async (status, ended) => {
    const { source } = tmdbAnswering({ ...frieren, status })
    expect((await source.fetchTitle({ type: 'tv', id: 1 }))?.ended).toBe(ended)
  })

  it('is null when TMDB has no such title', async () => {
    const { source } = tmdbAnswering({}, 404)
    expect(await source.fetchTitle({ type: 'tv', id: 1 })).toBeNull()
  })
})

describe('when TMDB fails', () => {
  it('throws a TmdbError for a refused request', async () => {
    const { source } = tmdbAnswering({}, 401)
    await expect(source.search('x')).rejects.toThrow(TmdbError)
  })

  it('throws a TmdbError when the network is down', async () => {
    const source = new TmdbSource('test-token', async () => {
      throw new TypeError('fetch failed')
    })
    await expect(source.search('x')).rejects.toThrow(TmdbError)
  })
})
