import { totalEpisodes } from '@mitai/domain'
import type { LibraryItem } from '@mitai/domain'
import { Link } from '../../router.tsx'
import { Poster } from '../components/Poster.tsx'
import { isMovie, STATUS_LABELS } from '../labels.ts'
import styles from './LibraryGrid.module.css'
import { titleAddress } from './useOpenTitle.ts'

interface Props {
  items: LibraryItem[]
  /** For lists that mix several statuses. */
  showStatus: boolean
}

export function LibraryGrid({ items, showStatus }: Props) {
  return (
    <ul className={styles.grid}>
      {items.map((item) => {
        const { title } = item
        const detail = detailOf(item, showStatus)
        return (
          <li key={title.id}>
            <Link href={titleAddress(title.id)} className={styles.card}>
              <Poster name={title.name} url={title.posterUrl} />
              <p className={styles.name}>{title.name}</p>
              {title.originalName && <p className={styles.detail}>{title.originalName}</p>}
              {detail && <p className={styles.detail}>{detail}</p>}
            </Link>
          </li>
        )
      })}
    </ul>
  )
}

function detailOf({ entry, title }: LibraryItem, showStatus: boolean): string {
  const total = isMovie(title) ? null : totalEpisodes(title)
  return [
    showStatus && STATUS_LABELS[entry.status],
    entry.status === 'watching' && total !== null && `${entry.progress} of ${total}`,
  ]
    .filter(Boolean)
    .join(', ')
}

/** Holds the same space as the real grid, so nothing jumps when it arrives. */
export function LibraryGridLoading() {
  return (
    <div role="status">
      <span className="sr-only">Loading your library</span>
      <div className={styles.grid} aria-hidden="true">
        {Array.from({ length: 12 }, (_, index) => (
          <div key={index} className={styles.placeholder} />
        ))}
      </div>
    </div>
  )
}
