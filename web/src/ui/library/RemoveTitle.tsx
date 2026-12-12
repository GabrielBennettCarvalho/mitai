import { useState } from 'react'
import type { LibraryEntry, LibraryItem } from '@mitai/domain'
import { Button } from '../components/Button.tsx'
import { ErrorText, messageOf } from '../components/ErrorText.tsx'
import { useLibrary } from './libraryContext.ts'
import styles from './RemoveTitle.module.css'

interface Props {
  item: LibraryItem
  onRemoved: () => void
}

/**
 * A title added by mistake goes straight away, because adding it again brings everything
 * back. It only asks first when there's something to lose.
 */
export function RemoveTitle({ item: { entry, title }, onRemoved }: Props) {
  const { remove } = useLibrary()
  const [asking, setAsking] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function removeNow() {
    setError(null)
    try {
      await remove(title.id)
      onRemoved()
    } catch (cause) {
      setError(messageOf(cause))
    }
  }

  if (!asking) {
    return (
      <div>
        <Button look="danger" onClick={() => (hasRecords(entry) ? setAsking(true) : removeNow())}>
          Remove
        </Button>
        <ErrorText message={error} />
      </div>
    )
  }
  return (
    <div role="alert" className={styles.question}>
      <p>This also deletes your progress and dates for {title.name}, and can't be undone.</p>
      <div className={styles.answers}>
        <Button autoFocus onClick={() => setAsking(false)}>
          Keep it
        </Button>
        <Button look="danger" onClick={removeNow}>
          Remove from library
        </Button>
      </div>
      <ErrorText message={error} />
    </div>
  )
}

function hasRecords(entry: LibraryEntry): boolean {
  return (
    entry.progress > 0 ||
    entry.startedAt !== null ||
    entry.finishedAt !== null ||
    entry.score !== null ||
    entry.notes !== ''
  )
}
