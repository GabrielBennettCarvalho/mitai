export type MediaType = 'anime' | 'tv' | 'movie'

export type Status = 'planned' | 'watching' | 'completed' | 'dropped'

/** A calendar date in the user's time zone, as 'YYYY-MM-DD'. */
export type LocalDate = string

/** TMDB numbers movies and series separately, so an id means nothing without its type. */
export interface TmdbRef {
  type: 'tv' | 'movie'
  id: number
}

export interface Season {
  number: number
  name: string
  episodes: number
}

/** A series or movie in the shared catalogue. The user never edits this. */
export interface Title {
  id: string
  name: string
  /** The name in its own language, like 葬送のフリーレン. Null when it's the same as `name`. */
  originalName: string | null
  /** Every other known name, the original included, so search can match any of them. */
  otherNames: string[]
  mediaType: MediaType
  posterUrl: string | null
  /** Without specials. A movie is one season with one episode. Empty when unknown. */
  seasons: Season[]
  /** No more episodes are coming: the series ended or was cancelled, or the movie is out. */
  ended: boolean
  /** Null for titles added by hand. */
  tmdb: TmdbRef | null
}

/** What one user recorded about one title. A catalogue refresh never changes this. */
export interface LibraryEntry {
  userId: string
  titleId: string
  status: Status
  /** Episodes watched across the whole series. */
  progress: number
  /** 1–10 for the whole series, or null when not rated. */
  score: number | null
  notes: string
  startedAt: LocalDate | null
  finishedAt: LocalDate | null
  /** ISO timestamps. */
  addedAt: string
  updatedAt: string
}

/** What a user recorded, together with the title it's about. */
export interface LibraryItem {
  entry: LibraryEntry
  title: Title
}
