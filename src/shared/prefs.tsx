import { createContext, useContext, useMemo, type ReactNode } from 'react'
import { loadPersisted, usePersisted } from './hooks/usePersisted'

/** Preferences shared by every game. */
export interface Prefs {
  muted: boolean
  /** The 18+ gate. Content with `audience: 'adult'` stays hidden until this is true. */
  adultContent: boolean
}

interface PrefsValue extends Prefs {
  update: (patch: Partial<Prefs>) => void
}

const key = 'party.prefs.v1'
const defaults: Prefs = { muted: false, adultContent: false }

function accept(saved: unknown): Prefs | undefined {
  if (typeof saved !== 'object' || saved === null) return undefined
  const value = { ...defaults, ...saved } as Prefs
  return typeof value.muted === 'boolean' && typeof value.adultContent === 'boolean'
    ? { muted: value.muted, adultContent: value.adultContent } : undefined
}

// Before v2 the sound preference lived inside the Imposter settings.
function legacyMuted(): boolean {
  return loadPersisted('imposter.settings.v1', false, saved =>
    typeof saved === 'object' && saved !== null && 'muted' in saved && typeof saved.muted === 'boolean'
      ? saved.muted : undefined)
}

const PrefsContext = createContext<PrefsValue>({ ...defaults, update: () => {} })

export function PrefsProvider({ children }: { children: ReactNode }) {
  const [prefs, setPrefs] = usePersisted<Prefs>(key, { ...defaults, muted: legacyMuted() }, accept)
  const value = useMemo(() => ({ ...prefs, update: (patch: Partial<Prefs>) => setPrefs(p => ({ ...p, ...patch })) }),
    [prefs, setPrefs])
  return <PrefsContext.Provider value={value}>{children}</PrefsContext.Provider>
}

export function usePrefs() {
  return useContext(PrefsContext)
}
