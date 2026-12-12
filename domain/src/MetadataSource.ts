import type { MediaType, Title, TmdbRef } from './types.ts'

/** One search hit. Seasons and episode counts are only fetched when the user adds it. */
export interface SearchResult {
  tmdb: TmdbRef
  name: string
  /** Null when it's the same as `name`. */
  originalName: string | null
  mediaType: MediaType
  year: number | null
  posterUrl: string | null
}

/** What the catalogue copies for one title. It gets its own id when it's saved. */
export interface TitleData extends Omit<Title, 'id'> {
  tmdb: TmdbRef
}

/** Where titles come from. Implemented with TMDB in the API. */
export interface MetadataSource {
  search(query: string): Promise<SearchResult[]>
  /** Null when the source has no such title. */
  fetchTitle(ref: TmdbRef): Promise<TitleData | null>
}
