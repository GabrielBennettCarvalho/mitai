import { useEffect, useState } from 'react'
import type { SearchResult } from '@mitai/domain'
import { searchTitles } from '../../api/client.ts'

export type SearchState =
  | { phase: 'idle' }
  /** Still shows the previous results, so the list doesn't flash while typing. */
  | { phase: 'loading'; results: SearchResult[] }
  | { phase: 'ready'; results: SearchResult[] }
  | { phase: 'error'; message: string }

// Long enough to skip the letters in between, short enough not to feel slow.
const TYPING_PAUSE_MS = 300

/** Searches a moment after the user stops typing, and drops answers to older searches. */
export function useTitleSearch(text: string): { search: SearchState; retry: () => void } {
  const query = text.trim()
  const [attempt, setAttempt] = useState(0)
  const [answer, setAnswer] = useState<{ key: string; results: SearchResult[]; error?: string }>()
  // Says which search an answer belongs to. Trying again counts as a new one.
  const key = `${attempt}:${query}`

  useEffect(() => {
    if (query === '') return
    const controller = new AbortController()
    const timer = setTimeout(() => {
      searchTitles(query, controller.signal).then(
        (results) => setAnswer({ key, results }),
        (error: Error) => {
          if (!controller.signal.aborted) setAnswer({ key, results: [], error: error.message })
        },
      )
    }, TYPING_PAUSE_MS)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [key, query])

  return { search: stateOf(), retry: () => setAttempt((current) => current + 1) }

  function stateOf(): SearchState {
    if (query === '') return { phase: 'idle' }
    if (answer?.key !== key) return { phase: 'loading', results: answer?.results ?? [] }
    if (answer.error !== undefined) return { phase: 'error', message: answer.error }
    return { phase: 'ready', results: answer.results }
  }
}
