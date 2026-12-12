import type { ReactNode } from 'react'
import { Link, useLocation } from '../../router.tsx'
import { Icon } from '../components/Icon.tsx'
import { SearchField } from '../search/SearchField.tsx'
import { ThemeSelect } from '../theme/ThemeSelect.tsx'
import { Credits } from './Credits.tsx'
import styles from './AppFrame.module.css'

/**
 * What stays the same around every page: a header on a computer, and a bar within thumb
 * reach on a phone. On the phone's search page the header is only the search field and the
 * bar steps aside, so the results get the space that the keyboard leaves.
 */
export function AppFrame({ children }: { children: ReactNode }) {
  const { pathname } = useLocation()
  const searching = pathname === '/search'

  return (
    <div className={styles.frame} data-searching={searching || undefined}>
      <header className={styles.header}>
        <Link href="/" className={styles.back} aria-label="Back to your library">
          <Icon name="back" />
        </Link>
        <Link href="/" className={styles.brand}>
          Mitai
        </Link>
        <nav aria-label="Main" className={styles.headerNav}>
          <Link href="/" aria-current={pathname === '/' ? 'page' : undefined}>
            Library
          </Link>
        </nav>
        <div className={styles.search}>
          <SearchField />
        </div>
        <div className={styles.theme}>
          <ThemeSelect />
        </div>
      </header>

      <main className={styles.main}>{children}</main>

      <Credits />

      <nav aria-label="Main" className={styles.bottomBar}>
        <Link href="/" aria-current={pathname === '/' ? 'page' : undefined}>
          <Icon name="library" />
          Library
        </Link>
        <Link href="/search" aria-current={searching ? 'page' : undefined}>
          <Icon name="search" />
          Search
        </Link>
      </nav>
    </div>
  )
}
