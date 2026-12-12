import { useState } from 'react'
import type { SearchResult } from '@mitai/domain'
import { Button } from '../components/Button.tsx'
import { ErrorText, messageOf } from '../components/ErrorText.tsx'
import { Poster } from '../components/Poster.tsx'
import { kindLabel } from '../labels.ts'
import { useLibrary } from '../library/libraryContext.ts'
import styles from './SearchResultRow.module.css'

interface Props {
  result: SearchResult
  onAdded: (name: string) => void
}

export function SearchResultRow({ result, onAdded }: Props) {
  const { add, has } = useLibrary()
  const [adding, setAdding] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const added = has(result.tmdb)
  const details = [kindLabel(result.mediaType, result.tmdb.type), result.year].filter(Boolean).join(', ')

  async function addTitle() {
    if (added || adding) return
    setAdding(true)
    setError(null)
    try {
      await add(result.tmdb)
      onAdded(result.name)
    } catch (cause) {
      setError(messageOf(cause))
    } finally {
      setAdding(false)
    }
  }

  return (
    <li className={styles.row}>
      <div className={styles.poster}>
        <Poster name={result.name} url={result.posterUrl} />
      </div>
      <div className={styles.text}>
        <p className={styles.name}>{result.name}</p>
        {result.originalName && <p className={styles.quiet}>{result.originalName}</p>}
        <p className={styles.quiet}>{details}</p>
        <ErrorText message={error} />
      </div>
      {/* Stays the same button throughout, so keyboard focus isn't lost after adding. */}
      <Button
        look={added ? 'quiet' : 'action'}
        aria-disabled={added || adding}
        aria-label={added ? `${result.name} is in your library` : `Add ${result.name}`}
        onClick={addTitle}
      >
        {added ? 'Added' : adding ? 'Adding' : 'Add'}
      </Button>
    </li>
  )
}
