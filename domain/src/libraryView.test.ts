import { describe, expect, it } from 'vitest'
import { filterLibrary, sortLibrary } from './libraryView.ts'
import type { LibraryFilter } from './libraryView.ts'
import { makeEntry } from './testing/makeEntry.ts'
import { makeTitle } from './testing/makeTitle.ts'
import type { LibraryEntry, LibraryItem, Title } from './types.ts'

function makeItem(title: Partial<Title>, entry: Partial<LibraryEntry> = {}): LibraryItem {
  return { title: makeTitle({ otherNames: [], ...title }), entry: makeEntry(entry) }
}

const names = (items: LibraryItem[]) => items.map((item) => item.title.name)

const ANY: LibraryFilter = { status: null, mediaType: null, query: '' }

describe('filterLibrary', () => {
  const titan = makeItem({
    name: 'Attack on Titan',
    otherNames: ['進撃の巨人', 'Shingeki no Kyojin', 'Ataque dos Titãs'],
  })
  const pokemon = makeItem({ name: 'Pokémon' })
  const arrival = makeItem({ name: 'Arrival', mediaType: 'movie' }, { status: 'completed' })
  const all = [titan, pokemon, arrival]

  it('keeps everything in the same order when nothing is filtered', () => {
    expect(filterLibrary(all, ANY)).toEqual(all)
    expect(filterLibrary(all, { ...ANY, query: '   ' })).toEqual(all)
  })

  it('filters by status', () => {
    expect(names(filterLibrary(all, { ...ANY, status: 'completed' }))).toEqual(['Arrival'])
    expect(filterLibrary(all, { ...ANY, status: 'dropped' })).toEqual([])
  })

  it('filters by type', () => {
    expect(names(filterLibrary(all, { ...ANY, mediaType: 'movie' }))).toEqual(['Arrival'])
  })

  it.each([
    ['the name, ignoring case', 'TITAN', 'Attack on Titan'],
    ['a name in another language', 'shingeki', 'Attack on Titan'],
    ['the original script', '巨人', 'Attack on Titan'],
    ['accents missing from the query', 'titas', 'Attack on Titan'],
    ['accents missing from the name', 'arrivál', 'Arrival'],
    ['spaces around the query', '  pokemon ', 'Pokémon'],
  ])('matches %s', (_case, query, expected) => {
    expect(names(filterLibrary(all, { ...ANY, query }))).toEqual([expected])
  })

  it('needs every condition to match', () => {
    expect(filterLibrary(all, { ...ANY, mediaType: 'movie', query: 'titan' })).toEqual([])
  })
})

describe('sortLibrary', () => {
  it('puts the newest first', () => {
    const items = [
      makeItem({ name: 'Old' }, { addedAt: '2026-01-01T00:00:00.000Z' }),
      makeItem({ name: 'New' }, { addedAt: '2026-12-01T00:00:00.000Z' }),
    ]
    expect(names(sortLibrary(items, 'added'))).toEqual(['New', 'Old'])
  })

  it('sorts titles A to Z, ignoring case and reading numbers as numbers', () => {
    const items = ['part 10', 'Part 2', 'arrival', 'Bleach'].map((name) => makeItem({ name }))
    expect(names(sortLibrary(items, 'title'))).toEqual(['arrival', 'Bleach', 'Part 2', 'part 10'])
  })

  it('breaks ties by title', () => {
    expect(names(sortLibrary([makeItem({ name: 'B' }), makeItem({ name: 'A' })], 'added'))).toEqual([
      'A',
      'B',
    ])
  })

  it('leaves the original array alone', () => {
    const items = [makeItem({ name: 'B' }), makeItem({ name: 'A' })]
    sortLibrary(items, 'title')
    expect(names(items)).toEqual(['B', 'A'])
  })
})
