import type { EntryChange, LibraryItem, SearchResult, TmdbRef } from '@mitai/domain'

/** A request that failed. The message is written for the person using the site. */
export class ApiError extends Error {}

const UNREACHABLE = "Mitai's server isn't answering. Try again in a moment."

export function searchTitles(query: string, signal?: AbortSignal): Promise<SearchResult[]> {
  return request(`/search?${new URLSearchParams({ q: query })}`, { signal })
}

export function getLibrary(signal?: AbortSignal): Promise<LibraryItem[]> {
  return request('/library', { signal })
}

export function addToLibrary({ type, id }: TmdbRef): Promise<LibraryItem> {
  return request('/library', json('POST', { type, id }))
}

export function changeEntry(titleId: string, change: EntryChange): Promise<LibraryItem> {
  return request(`/library/${encodeURIComponent(titleId)}`, json('PATCH', change))
}

export function removeFromLibrary(titleId: string): Promise<void> {
  return request(`/library/${encodeURIComponent(titleId)}`, { method: 'DELETE' })
}

function json(method: string, body: unknown): RequestInit {
  return { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }
}

// The API is ours and shares these types through @mitai/domain, so its answers are trusted
// to have the right shape.
async function request<T>(path: string, init: RequestInit): Promise<T> {
  let response: Response
  try {
    response = await fetch(`/api${path}`, init)
  } catch (error) {
    // Cancelled on purpose, for example because the user typed another letter.
    if (init.signal?.aborted) throw error
    throw new ApiError(UNREACHABLE, { cause: error })
  }
  if (!response.ok) throw new ApiError(await errorMessage(response))
  if (response.status === 204) return undefined as T
  return (await response.json()) as T
}

async function errorMessage(response: Response): Promise<string> {
  try {
    const body: unknown = await response.json()
    if (typeof body === 'object' && body !== null && 'error' in body) return String(body.error)
  } catch {
    // Not JSON, so it didn't come from our API.
  }
  return UNREACHABLE
}
