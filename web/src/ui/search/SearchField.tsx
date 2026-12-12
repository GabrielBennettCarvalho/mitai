import { useEffect, useRef } from 'react'
import { navigate, useLocation } from '../../router.tsx'
import { Icon } from '../components/Icon.tsx'
import { TextField } from '../components/TextField.tsx'
import styles from './SearchField.module.css'

/**
 * The one search field, always in the header. Typing in it on any page opens the results,
 * and the field itself stays where it is.
 */
export function SearchField() {
  const { pathname, searchParams } = useLocation()
  const input = useRef<HTMLInputElement>(null)
  const searching = pathname === '/search'
  // The search lives in the address, so refreshing or going back keeps it.
  const query = searching ? (searchParams.get('q') ?? '') : ''

  function search(next: string) {
    const address = next === '' ? '/search' : `/search?${new URLSearchParams({ q: next })}`
    // One step in the history for the whole search, not one per letter.
    navigate(address, { replace: searching })
  }

  // On a phone the field only appears once the search page opens, so focus it then.
  const startsEmpty = searching && query === ''
  useEffect(() => {
    if (startsEmpty) input.current?.focus()
  }, [startsEmpty])

  // Pressing / anywhere goes to the search, like on GitHub.
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const busy =
        event.target instanceof Element && event.target.closest('input, select, textarea, dialog')
      if (event.key !== '/' || busy || event.ctrlKey || event.metaKey || event.altKey) return
      event.preventDefault()
      input.current?.focus()
      // Focus does nothing while the field is hidden, as on a phone outside the search page.
      if (document.activeElement !== input.current) navigate('/search')
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  return (
    <TextField
      label="Search for a title to add"
      placeholder="Search or add a title"
      icon={<Icon name="search" />}
      hint={
        <kbd className={styles.hint} aria-hidden="true">
          /
        </kbd>
      }
      inputRef={input}
      value={query}
      onChange={search}
      enterKeyHint="search"
    />
  )
}
