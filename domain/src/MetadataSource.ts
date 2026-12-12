import type { MediaType, TmdbRef } from './types'

/** One search hit. Seasons and episode counts are only fetched when the user adds it. */
export interface SearchResult {
  tmdb: TmdbRef
  name: string
  mediaType: MediaType
  year: number | null
  posterUrl: string | null
}

/** Where titles come from. Implemented with TMDB in the API. */
export interface MetadataSource {
  search(query: string): Promise<SearchResult[]>
}
