import type { MediaType, Status, Title, TmdbRef } from '@mitai/domain'

export const STATUS_LABELS: Record<Status, string> = {
  watching: 'Watching',
  planned: 'Plan to watch',
  completed: 'Completed',
  dropped: 'Dropped',
}

/** In the order they are shown. */
export const STATUSES: readonly Status[] = ['watching', 'planned', 'completed', 'dropped']

export const MEDIA_TYPES: readonly { value: MediaType; label: string }[] = [
  { value: 'anime', label: 'Anime' },
  { value: 'tv', label: 'Series' },
  { value: 'movie', label: 'Movies' },
]

/** Anime movies too, which have the media type 'anime'. */
export function isMovie(title: Title): boolean {
  return title.mediaType === 'movie' || title.tmdb?.type === 'movie'
}

/** Anime covers series and movies, so say which one it is. */
export function kindLabel(mediaType: MediaType, tmdbType: TmdbRef['type']): string {
  if (mediaType === 'anime') return tmdbType === 'movie' ? 'Anime movie' : 'Anime series'
  return mediaType === 'movie' ? 'Movie' : 'Series'
}
