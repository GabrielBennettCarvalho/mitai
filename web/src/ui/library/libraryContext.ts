import { createContext, useContext } from 'react'
import type { EntryChange, LibraryItem, TmdbRef } from '@mitai/domain'

export type LibraryState =
  | { phase: 'loading' }
  | { phase: 'error'; message: string }
  | { phase: 'ready'; items: LibraryItem[] }

interface LibraryContextValue {
  library: LibraryState
  reload: () => void
  /** Rejects with a message to show when the title couldn't be added. */
  add: (ref: TmdbRef) => Promise<void>
  has: (ref: TmdbRef) => boolean
  /** Shows the change right away. Rejects with a message to show if it wasn't saved. */
  change: (item: LibraryItem, change: EntryChange) => Promise<void>
  /** Rejects with a message to show when the title couldn't be removed. */
  remove: (titleId: string) => Promise<void>
}

export const LibraryContext = createContext<LibraryContextValue | null>(null)

/** The user's library, shared by every page so a new title shows up everywhere at once. */
export function useLibrary(): LibraryContextValue {
  const value = useContext(LibraryContext)
  if (!value) throw new Error('useLibrary needs a LibraryProvider around it')
  return value
}
