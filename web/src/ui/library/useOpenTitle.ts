import { useEffect, useRef } from 'react'
import { navigate, useLocation } from '../../router.tsx'

/** The address that opens a title over the library. */
export function titleAddress(titleId: string): string {
  return `/?${new URLSearchParams({ title: titleId })}`
}

/** Which title is open. It's part of the address, so a phone's back button closes it. */
export function useOpenTitle(): { openId: string | null; close: () => void } {
  const openId = useLocation().searchParams.get('title')
  // Whether the step before this one in the history is the library without the title.
  const openedHere = useRef(false)
  const previousId = useRef(openId)

  useEffect(() => {
    if (openId !== previousId.current) openedHere.current = openId !== null
    previousId.current = openId
  }, [openId])

  function close() {
    // Going back, instead of forward to the library again, keeps the history tidy. Someone
    // who arrived straight at this address has nothing of ours to go back to.
    if (openedHere.current) history.back()
    else navigate('/', { replace: true })
  }

  return { openId, close }
}
