import { useState } from 'react'
import type { EntryChange, LibraryItem } from '@mitai/domain'
import { messageOf } from '../components/ErrorText.tsx'
import { useLibrary } from './libraryContext.ts'

type ChangeKind = 'status' | 'progress' | 'dates'

/** What every control that edits a title needs. */
export interface EditorProps {
  item: LibraryItem
  onSave: (change: EntryChange) => void
  /** Why this control's last change wasn't saved. */
  error: string | null
}

/**
 * Saves changes to one title. The error is kept here and not in each control, so the next
 * change clears it wherever it was made.
 */
export function useEntryChange(item: LibraryItem) {
  const { change } = useLibrary()
  const [failure, setFailure] = useState<{ kind: ChangeKind; message: string } | null>(null)

  async function save(entryChange: EntryChange) {
    setFailure(null)
    try {
      await change(item, entryChange)
    } catch (cause) {
      setFailure({ kind: kindOf(entryChange), message: messageOf(cause) })
    }
  }

  return { save, errorFor: (kind: ChangeKind) => (failure?.kind === kind ? failure.message : null) }
}

function kindOf(change: EntryChange): ChangeKind {
  if ('status' in change) return 'status'
  return 'progress' in change ? 'progress' : 'dates'
}
