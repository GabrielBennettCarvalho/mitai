export type MediaType = 'anime' | 'tv' | 'movie'

export type Status = 'planned' | 'watching' | 'completed' | 'dropped'

/** A calendar date in the user's time zone, as 'YYYY-MM-DD'. */
export type LocalDate = string

/** Where a title's metadata came from. Null for titles added by hand. */
export interface SourceRef {
  provider: 'anilist' | 'tmdb'
  externalId: string
  posterUrl: string | null
}

/** One title in the user's library. Plain data: rules live in functions, not here. */
export interface Entry {
  id: string
  title: string
  mediaType: MediaType
  status: Status
  /** Episodes watched. A movie counts as one episode. */
  progress: number
  /** Null while unknown, e.g. for a show that is still airing. A movie has 1. */
  totalEpisodes: number | null
  /** 1–10, or null when not rated. */
  score: number | null
  notes: string
  startedAt: LocalDate | null
  finishedAt: LocalDate | null
  /** ISO timestamps. */
  addedAt: string
  updatedAt: string
  source: SourceRef | null
}
