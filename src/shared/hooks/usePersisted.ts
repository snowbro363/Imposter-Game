import { useEffect, useState } from 'react'

type Store = 'local' | 'session'

function storage(kind: Store): Storage | undefined {
  try {
    return kind === 'local' ? localStorage : sessionStorage
  } catch {
    return undefined
  }
}

/**
 * Read a JSON value. `accept` receives the parsed value (or null) and returns the value to use,
 * or undefined to fall back. This is where old saves get migrated.
 */
export function loadPersisted<T>(key: string, fallback: T, accept: (saved: unknown) => T | undefined = v => v as T,
  kind: Store = 'local'): T {
  try {
    const saved: unknown = JSON.parse(storage(kind)?.getItem(key) ?? 'null')
    if (saved !== null) {
      const value = accept(saved)
      if (value !== undefined) return value
    }
  } catch { /* Storage may be unavailable or corrupt. */ }
  return fallback
}

export function savePersisted(key: string, value: unknown, kind: Store = 'local') {
  try {
    storage(kind)?.setItem(key, JSON.stringify(value))
  } catch { /* Keep playing with the in-memory value. */ }
}

/** Save `value` whenever it changes, unless `valid` says it is not worth keeping. */
export function useSaveEffect(key: string, value: unknown, valid = true, kind: Store = 'local') {
  useEffect(() => {
    if (valid) savePersisted(key, value, kind)
  }, [key, value, valid, kind])
}

/** useState that survives reloads. */
export function usePersisted<T>(key: string, fallback: T, accept?: (saved: unknown) => T | undefined,
  kind: Store = 'local') {
  const state = useState(() => loadPersisted(key, fallback, accept, kind))
  useSaveEffect(key, state[0], true, kind)
  return state
}
