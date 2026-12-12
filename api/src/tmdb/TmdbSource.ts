import type { MediaType, MetadataSource, SearchResult, TitleData, TmdbRef } from '@mitai/domain'

const API_URL = 'https://api.themoviedb.org/3'
const POSTER_URL = 'https://image.tmdb.org/t/p/w342'
const ANIMATION_GENRE = 16
const TIMEOUT_MS = 8000

/** TMDB could not be reached or refused the request. Not the user's fault. */
export class TmdbError extends Error {}

// Only the fields we read. TMDB sends many more.
interface SearchHit {
  id: number
  media_type: 'tv' | 'movie' | 'person'
  name?: string
  title?: string
  original_name?: string
  original_title?: string
  original_language?: string
  genre_ids?: number[]
  first_air_date?: string
  release_date?: string
  poster_path?: string | null
}

interface Details {
  id: number
  name?: string
  title?: string
  original_name?: string
  original_title?: string
  original_language: string
  genres: { id: number }[]
  status: string
  poster_path: string | null
  seasons?: { season_number: number; name: string; episode_count: number }[]
  // Series use `results`, movies use `titles`.
  alternative_titles: { results?: { title: string }[]; titles?: { title: string }[] }
  translations: { translations: { data: { name?: string; title?: string } }[] }
}

export class TmdbSource implements MetadataSource {
  readonly #token: string
  readonly #fetch: typeof fetch

  constructor(token: string, fetchFn: typeof fetch = fetch) {
    this.#token = token
    this.#fetch = fetchFn
  }

  async search(query: string): Promise<SearchResult[]> {
    const page = await this.#get<{ results: SearchHit[] }>('/search/multi', {
      query,
      language: 'en-US',
      include_adult: 'false',
    })
    return (page?.results ?? []).flatMap((hit) => {
      if (hit.media_type === 'person') return []
      const name = hit.name ?? hit.title ?? ''
      return {
        tmdb: { type: hit.media_type, id: hit.id },
        name,
        originalName: originalNameOf(hit, name),
        mediaType: mediaTypeOf(hit.media_type, hit.original_language, hit.genre_ids ?? []),
        year: yearOf(hit.first_air_date ?? hit.release_date),
        posterUrl: posterUrlOf(hit.poster_path),
      }
    })
  }

  async fetchTitle(ref: TmdbRef): Promise<TitleData | null> {
    const details = await this.#get<Details>(`/${ref.type}/${ref.id}`, {
      language: 'en-US',
      append_to_response: 'alternative_titles,translations',
    })
    if (!details) return null

    const name = details.name ?? details.title ?? ''
    const genreIds = details.genres.map((genre) => genre.id)
    return {
      tmdb: ref,
      name,
      originalName: originalNameOf(details, name),
      otherNames: otherNamesOf(details, name),
      mediaType: mediaTypeOf(ref.type, details.original_language, genreIds),
      posterUrl: posterUrlOf(details.poster_path),
      seasons: ref.type === 'movie' ? MOVIE_SEASONS : seasonsOf(details),
      ended: ENDED_STATUSES.includes(details.status),
    }
  }

  /** Null when TMDB answers 404. Any other failure is a TmdbError. */
  async #get<T>(path: string, params: Record<string, string>): Promise<T | null> {
    const url = `${API_URL}${path}?${new URLSearchParams(params)}`
    let response: Response
    try {
      response = await this.#fetch(url, {
        headers: { Authorization: `Bearer ${this.#token}`, Accept: 'application/json' },
        signal: AbortSignal.timeout(TIMEOUT_MS),
      })
    } catch (cause) {
      throw new TmdbError('Could not reach TMDB', { cause })
    }
    if (response.status === 404) return null
    if (!response.ok) throw new TmdbError(`TMDB answered ${response.status}`)
    return (await response.json()) as T
  }
}

// A cancelled series counts as ended, or it could never be Completed.
const ENDED_STATUSES = ['Ended', 'Canceled', 'Released']

const MOVIE_SEASONS = [{ number: 1, name: 'Movie', episodes: 1 }]

/** TMDB has no "anime" type, so we treat Japanese animation as anime. */
function mediaTypeOf(type: TmdbRef['type'], language: string | undefined, genreIds: number[]): MediaType {
  return language === 'ja' && genreIds.includes(ANIMATION_GENRE) ? 'anime' : type
}

/** Season 0 holds the specials, which don't count towards progress (decision 0003). */
function seasonsOf(details: Details): TitleData['seasons'] {
  return (details.seasons ?? [])
    .filter((season) => season.season_number > 0)
    .map((season) => ({
      number: season.season_number,
      name: season.name,
      episodes: season.episode_count,
    }))
}

function originalNameOf(
  source: { original_name?: string; original_title?: string },
  name: string,
): string | null {
  const original = source.original_name ?? source.original_title
  // BLEACH under Bleach would only be noise.
  return original && original.toLowerCase() !== name.toLowerCase() ? original : null
}

function otherNamesOf(details: Details, name: string): string[] {
  const { alternative_titles: alternative, translations } = details
  const names = [
    details.original_name ?? details.original_title,
    ...(alternative.results ?? alternative.titles ?? []).map((entry) => entry.title),
    ...translations.translations.map(({ data }) => data.name ?? data.title),
  ]
  const unique = new Set(names.filter((other): other is string => Boolean(other)))
  unique.delete(name)
  return [...unique]
}

function yearOf(date: string | undefined): number | null {
  return date ? Number(date.slice(0, 4)) : null
}

function posterUrlOf(path: string | null | undefined): string | null {
  return path ? `${POSTER_URL}${path}` : null
}
