import { Button } from '../components/Button.tsx'
import { Message } from '../components/Message.tsx'
import { SearchResultRow } from './SearchResultRow.tsx'
import type { SearchState } from './useTitleSearch.ts'
import styles from './SearchResults.module.css'

interface Props {
  query: string
  search: SearchState
  onRetry: () => void
  onAdded: (name: string) => void
}

export function SearchResults(props: Props) {
  return <div className={styles.column}>{contentFor(props)}</div>
}

function contentFor({ query, search, onRetry, onAdded }: Props) {
  if (search.phase === 'idle') return <p className={styles.hint}>Type a name in any language</p>
  if (search.phase === 'error') {
    return (
      <Message isError title="The search didn't work" action={<Button onClick={onRetry}>Try again</Button>}>
        {search.message}
      </Message>
    )
  }
  if (search.results.length === 0) {
    return search.phase === 'loading' ? (
      <p role="status" className={styles.hint}>
        Searching…
      </p>
    ) : (
      <Message title={`Nothing found for “${query}”`}>
        Check the spelling, or try the title in another language.
      </Message>
    )
  }
  return (
    <ul aria-busy={search.phase === 'loading'}>
      {search.results.map((result) => (
        <SearchResultRow
          key={`${result.tmdb.type}/${result.tmdb.id}`}
          result={result}
          onAdded={onAdded}
        />
      ))}
    </ul>
  )
}
