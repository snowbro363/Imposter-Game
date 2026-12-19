import { useCallback, useEffect, useState } from 'react'

/** Read `#/<id>` from the URL, accepting only known ids. */
export function routeFrom(hash: string, ids: readonly string[]): string | null {
  const id = hash.replace(/^#\/?/, '').split(/[/?]/)[0] ?? ''
  return ids.includes(id) ? id : null
}

/**
 * Hash routing for the open game, so a refresh keeps you in the same game and the browser back
 * button returns to the chooser.
 */
export function useRoute(ids: readonly string[]): [string | null, (id: string | null) => void] {
  const [route, setRoute] = useState(() => routeFrom(location.hash, ids))
  useEffect(() => {
    const sync = () => setRoute(routeFrom(location.hash, ids))
    window.addEventListener('popstate', sync)
    window.addEventListener('hashchange', sync)
    return () => {
      window.removeEventListener('popstate', sync)
      window.removeEventListener('hashchange', sync)
    }
  }, [ids])
  const navigate = useCallback((id: string | null) => {
    const url = id ? '#/' + id : location.pathname + location.search
    if (id) history.pushState(null, '', url)
    else history.replaceState(null, '', url)
    setRoute(id)
  }, [])
  return [route, navigate]
}
