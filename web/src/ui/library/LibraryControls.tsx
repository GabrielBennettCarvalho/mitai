import type { LibraryFilter, LibrarySort, MediaType } from '@mitai/domain'
import { Icon } from '../components/Icon.tsx'
import { Select } from '../components/Select.tsx'
import { TextField } from '../components/TextField.tsx'
import { MEDIA_TYPES } from '../labels.ts'
import styles from './LibraryControls.module.css'

interface Props {
  filter: LibraryFilter
  onFilterChange: (filter: LibraryFilter) => void
  sort: LibrarySort
  onSortChange: (sort: LibrarySort) => void
}

const TYPES: { value: MediaType | 'all'; label: string }[] = [
  { value: 'all', label: 'All types' },
  ...MEDIA_TYPES,
]

const SORTS: { value: LibrarySort; label: string }[] = [
  { value: 'added', label: 'Recently added' },
  { value: 'title', label: 'Title, A to Z' },
]

export function LibraryControls({ filter, onFilterChange, sort, onSortChange }: Props) {
  return (
    <div className={styles.controls}>
      <div className={styles.query}>
        <TextField
          label="Filter your library by title"
          placeholder="Filter by title"
          icon={<Icon name="search" />}
          value={filter.query}
          onChange={(query) => onFilterChange({ ...filter, query })}
        />
      </div>
      <Select
        label="Type"
        hideLabel
        value={filter.mediaType ?? 'all'}
        options={TYPES}
        onChange={(type) => onFilterChange({ ...filter, mediaType: type === 'all' ? null : type })}
      />
      <Select label="Sort by" hideLabel value={sort} options={SORTS} onChange={onSortChange} />
    </div>
  )
}
