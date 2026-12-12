import { useSyncExternalStore } from 'react'
import type { ComponentProps, MouseEvent } from 'react'

// A few lines instead of a routing library: the site has two pages and no nested routes.
// Pages have real addresses so the back button works, which matters most on a phone.

export function navigate(to: string, options: { replace?: boolean } = {}): void {
  if (options.replace) history.replaceState(null, '', to)
  else history.pushState(null, '', to)
  // The browser only announces back and forward, so announce our own changes the same way.
  window.dispatchEvent(new PopStateEvent('popstate'))
}

export function useLocation(): URL {
  return new URL(useSyncExternalStore(subscribe, () => window.location.href))
}

function subscribe(onChange: () => void): () => void {
  window.addEventListener('popstate', onChange)
  return () => window.removeEventListener('popstate', onChange)
}

/** A normal link that changes page without reloading the site. */
export function Link({ href, ...props }: ComponentProps<'a'> & { href: string }) {
  function followInPlace(event: MouseEvent) {
    // Leave "open in a new tab" and similar to the browser.
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    navigate(href)
  }
  return <a href={href} onClick={followInPlace} {...props} />
}
