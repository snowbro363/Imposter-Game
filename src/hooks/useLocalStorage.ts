import { useEffect } from 'react'
import { defaults, validate } from '../state/gameReducer'
import type { Settings } from '../state/types'

const key = 'imposter.settings.v1'

export function loadSettings(): Settings {
  try {
    const parsed: Settings = JSON.parse(localStorage.getItem(key) ?? 'null')
    if (parsed && !validate(parsed)) return parsed
  } catch { /* Storage may be unavailable or corrupt. */ }
  return defaults
}

export function useLocalStorage(settings: Settings) {
  useEffect(() => {
    if (validate(settings)) return
    try {
      localStorage.setItem(key, JSON.stringify(settings))
    } catch { /* Keep playing with the in-memory settings. */ }
  }, [settings])
}
