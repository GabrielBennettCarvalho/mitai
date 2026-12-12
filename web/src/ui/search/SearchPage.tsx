import { useState } from 'react'
import { useLocation } from '../../router.tsx'
import { SearchResults } from './SearchResults.tsx'
import { useTitleSearch } from './useTitleSearch.ts'

/** The results only. The field is in the header: see SearchField. */
export function SearchPage() {
  const query = useLocation().searchParams.get('q') ?? ''
  const { search, retry } = useTitleSearch(query)
  const [announcement, setAnnouncement] = useState('')

  return (
    <>
      <title>Search - Mitai</title>
      <h1 className="sr-only">Search</h1>
      <SearchResults
        query={query.trim()}
        search={search}
        onRetry={retry}
        onAdded={(name) => setAnnouncement(`${name} is now in Plan to watch`)}
      />
      <p role="status" className="sr-only">
        {announcement}
      </p>
    </>
  )
}
