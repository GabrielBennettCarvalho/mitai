import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import type { EntryChange, LibraryItem, TmdbRef } from '@mitai/domain'
import * as api from '../../api/client.ts'
import { ChangeQueue } from './ChangeQueue.ts'
import { LibraryContext } from './libraryContext.ts'
import type { LibraryState } from './libraryContext.ts'

export function LibraryProvider({ children }: { children: ReactNode }) {
  const [library, setLibrary] = useState<LibraryState>({ phase: 'loading' })
  const [changes] = useState(
    () =>
      new ChangeQueue(api.changeEntry, (item) =>
        setLibrary((current) => replaceItem(current, item)),
      ),
  )
  // Changing this number loads the library again.
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    api.getLibrary(controller.signal).then(
      (items) => setLibrary({ phase: 'ready', items }),
      (error: Error) => {
        if (!controller.signal.aborted) setLibrary({ phase: 'error', message: error.message })
      },
    )
    return () => controller.abort()
  }, [attempt])

  function reload() {
    setLibrary({ phase: 'loading' })
    setAttempt((current) => current + 1)
  }

  async function add(ref: TmdbRef) {
    const added = await api.addToLibrary(ref)
    if (library.phase !== 'ready') return reload()
    setLibrary((current) => {
      if (current.phase !== 'ready') return current
      const others = current.items.filter((item) => item.title.id !== added.title.id)
      return { phase: 'ready', items: [added, ...others] }
    })
  }

  function has({ type, id }: TmdbRef) {
    return (
      library.phase === 'ready' &&
      library.items.some(({ title }) => title.tmdb?.type === type && title.tmdb.id === id)
    )
  }

  function change(item: LibraryItem, entryChange: EntryChange) {
    return changes.push(item, entryChange, new Date())
  }

  async function remove(titleId: string) {
    await api.removeFromLibrary(titleId)
    setLibrary((current) => {
      if (current.phase !== 'ready') return current
      return { phase: 'ready', items: current.items.filter((item) => item.title.id !== titleId) }
    })
  }

  return (
    <LibraryContext value={{ library, reload, add, has, change, remove }}>{children}</LibraryContext>
  )
}

/** Puts the new version of an item in the place of the old one. */
function replaceItem(library: LibraryState, changed: LibraryItem): LibraryState {
  if (library.phase !== 'ready') return library
  const items = library.items.map((item) => (item.title.id === changed.title.id ? changed : item))
  return { phase: 'ready', items }
}
