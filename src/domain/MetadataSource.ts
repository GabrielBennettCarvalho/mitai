import type { MediaType, SourceRef } from './types'

/** One search hit, ready to become an Entry when the user adds it. */
export interface SearchResult {
  source: SourceRef
  title: string
  mediaType: MediaType
  totalEpisodes: number | null
  year: number | null
}

/** A metadata provider such as AniList or TMDB. */
export interface MetadataSource {
  search(query: string): Promise<SearchResult[]>
}
