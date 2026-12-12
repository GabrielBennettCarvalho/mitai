import { totalEpisodes } from '@mitai/domain'
import { Button } from '../components/Button.tsx'
import { ErrorText } from '../components/ErrorText.tsx'
import { NumberField } from '../components/NumberField.tsx'
import { Section } from '../components/Section.tsx'
import styles from './EpisodesEditor.module.css'
import type { EditorProps } from './useEntryChange.ts'

/** +1 for following along, and a number to type over for catching up or fixing a mistake. */
export function EpisodesEditor({ item: { entry, title }, onSave, error }: EditorProps) {
  const total = totalEpisodes(title)
  const seenAll = entry.progress === total

  function watchNext() {
    if (!seenAll) onSave({ progress: entry.progress + 1 })
  }

  return (
    <Section title="Episodes watched">
      <div className={styles.row}>
        <NumberField
          label="Episodes watched"
          value={entry.progress}
          onCommit={(progress) => onSave({ progress })}
        />
        {total !== null && <span>of {total}</span>}
        <div className={styles.next}>
          <Button
            look="action"
            aria-disabled={seenAll}
            aria-label={seenAll ? 'No more episodes' : `Mark episode ${entry.progress + 1} as watched`}
            onClick={watchNext}
          >
            +1
          </Button>
        </div>
      </div>
      {seenAll && !title.ended && total > 0 && <p className={styles.note}>You're up to date.</p>}
      <ErrorText message={error} />
      <p role="status" className="sr-only">
        {entry.progress} watched
      </p>
    </Section>
  )
}
