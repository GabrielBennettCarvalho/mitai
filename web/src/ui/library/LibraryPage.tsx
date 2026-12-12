import { useEffect, useRef, useState } from 'react'
import { filterLibrary, sortLibrary } from '@mitai/domain'
import type { LibraryFilter, LibraryItem, LibrarySort } from '@mitai/domain'
import { navigate } from '../../router.tsx'
import { Button } from '../components/Button.tsx'
import { Message } from '../components/Message.tsx'
import { STATUS_LABELS } from '../labels.ts'
import { LibraryControls } from './LibraryControls.tsx'
import { LibraryGrid, LibraryGridLoading } from './LibraryGrid.tsx'
import { useLibrary } from './libraryContext.ts'
import styles from './LibraryPage.module.css'
import { StatusTabs } from './StatusTabs.tsx'
import { TitleDialog } from './TitleDialog.tsx'
import { useOpenTitle } from './useOpenTitle.ts'

export function LibraryPage() {
  const { library } = useLibrary()
  const { openId, close } = useOpenTitle()
  const heading = useRef<HTMLHeadingElement>(null)
  const open =
    library.phase === 'ready' ? library.items.find((item) => item.title.id === openId) : undefined

  // Focus goes back to the poster that was clicked, unless changing the status moved it to
  // another tab. Then it would be lost, so the keyboard continues from the top of the page.
  const isOpen = open !== undefined
  useEffect(() => {
    if (!isOpen) return
    const element = heading.current
    return () => {
      if (document.activeElement === document.body) element?.focus()
    }
  }, [isOpen])

  return (
    <>
      <title>Library - Mitai</title>
      <h1 ref={heading} tabIndex={-1} className={styles.heading}>
        Library
      </h1>
      <LibraryContent />
      {open && <TitleDialog key={open.title.id} item={open} onClose={close} />}
    </>
  )
}

function LibraryContent() {
  const { library, reload } = useLibrary()
  switch (library.phase) {
    case 'loading':
      return <LibraryGridLoading />
    case 'error':
      return (
        <Message
          isError
          title="Your library couldn't be loaded"
          action={<Button onClick={reload}>Try again</Button>}
        >
          {library.message}
        </Message>
      )
    case 'ready':
      return library.items.length === 0 ? <EmptyLibrary /> : <FilledLibrary items={library.items} />
  }
}

function EmptyLibrary() {
  return (
    <Message
      title="Add the first thing you want to watch"
      action={
        <Button look="action" onClick={() => navigate('/search')}>
          Search for a title
        </Button>
      }
    />
  )
}

const NO_FILTER: LibraryFilter = { status: null, mediaType: null, query: '' }

function FilledLibrary({ items }: { items: LibraryItem[] }) {
  const [filter, setFilter] = useState(NO_FILTER)
  const [sort, setSort] = useState<LibrarySort>('added')
  const shown = sortLibrary(filterLibrary(items, filter), sort)
  const inThisTab = filterLibrary(items, { ...NO_FILTER, status: filter.status })

  return (
    <>
      <StatusTabs
        items={items}
        selected={filter.status}
        onSelect={(status) => setFilter({ ...filter, status })}
      />
      <LibraryControls filter={filter} onFilterChange={setFilter} sort={sort} onSortChange={setSort} />
      <p role="status" className="sr-only">
        {shown.length === 1 ? '1 title' : `${shown.length} titles`}
      </p>
      {shown.length > 0 ? (
        <LibraryGrid items={shown} showStatus={filter.status === null} />
      ) : filter.status !== null && inThisTab.length === 0 ? (
        <Message title={`${STATUS_LABELS[filter.status]} is empty`}>
          Open a title and change its status to move it here.
        </Message>
      ) : (
        <Message
          title="Nothing matches those filters"
          action={
            <Button onClick={() => setFilter({ ...NO_FILTER, status: filter.status })}>
              Clear filters
            </Button>
          }
        />
      )}
    </>
  )
}
