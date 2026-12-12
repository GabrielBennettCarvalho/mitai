import { totalEpisodes } from '@mitai/domain'
import type { LibraryItem, Title } from '@mitai/domain'
import { Button } from '../components/Button.tsx'
import { Dialog } from '../components/Dialog.tsx'
import { Poster } from '../components/Poster.tsx'
import { isMovie } from '../labels.ts'
import { DatesEditor } from './DatesEditor.tsx'
import { EpisodesEditor } from './EpisodesEditor.tsx'
import { RemoveTitle } from './RemoveTitle.tsx'
import { StatusPicker } from './StatusPicker.tsx'
import styles from './TitleDialog.module.css'
import { useEntryChange } from './useEntryChange.ts'

interface Props {
  item: LibraryItem
  onClose: () => void
}

/** One title from the library, and what the user can change about it. */
export function TitleDialog({ item, onClose }: Props) {
  const { entry, title } = item
  const { save, errorFor } = useEntryChange(item)
  return (
    <Dialog label={title.name} onClose={onClose}>
      <div className={styles.top}>
        <div className={styles.poster}>
          <Poster name={title.name} url={title.posterUrl} />
        </div>
        <div className={styles.about}>
          <h2>{title.name}</h2>
          {title.originalName && <p>{title.originalName}</p>}
          <p>{describe(title)}</p>
        </div>
      </div>
      {!isMovie(title) && (
        <EpisodesEditor item={item} onSave={save} error={errorFor('progress')} />
      )}
      <StatusPicker item={item} onSave={save} error={errorFor('status')} />
      {entry.status !== 'planned' && (
        <DatesEditor item={item} onSave={save} error={errorFor('dates')} />
      )}
      <div className={styles.actions}>
        <RemoveTitle item={item} onRemoved={onClose} />
        <div className={styles.close}>
          <Button onClick={onClose}>Close</Button>
        </div>
      </div>
    </Dialog>
  )
}

function describe(title: Title): string {
  if (isMovie(title)) return title.ended ? 'Movie' : 'Movie, not out yet'
  const total = totalEpisodes(title)
  const episodes =
    total === null ? 'Episodes not known yet' : `${total} ${total === 1 ? 'episode' : 'episodes'}`
  return title.ended ? episodes : `${episodes}, still being released`
}
