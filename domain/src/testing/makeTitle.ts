import type { Title } from '../types.ts'

/** A valid title for tests: a series that ended, with 12 + 16 episodes. */
export function makeTitle(overrides: Partial<Title> = {}): Title {
  return {
    id: 't1',
    name: 'Frieren',
    originalName: '葬送のフリーレン',
    otherNames: ['葬送のフリーレン', 'Sousou no Frieren'],
    mediaType: 'anime',
    posterUrl: null,
    seasons: [
      { number: 1, name: 'Season 1', episodes: 12 },
      { number: 2, name: 'Season 2', episodes: 16 },
    ],
    ended: true,
    tmdb: null,
    ...overrides,
  }
}
