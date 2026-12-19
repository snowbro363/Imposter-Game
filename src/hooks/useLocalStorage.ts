import { useEffect, useReducer } from 'react'
import { defaults, validate } from '../state/gameReducer'
import type { Settings } from '../state/types'
import { charadesReducer, newMatch, settingsError, type CharadesSettings } from '../state/charades'

const key = 'imposter.settings.v1'
const charadesKeys = { reverse: 'charades.settings.v1', classic: 'classic-charades.settings.v1' }

function loadCharades(defaults: CharadesSettings) {
  const { variant } = defaults
  try {
    const saved = JSON.parse(localStorage.getItem(charadesKeys[variant]) ?? 'null')
    // Existing Reverse Charades saves predate the variant field.
    const settings = { ...saved, variant }
    if (saved && !settingsError(settings)) return newMatch(settings)
  } catch { /* Storage may be unavailable or corrupt. */ }
  return newMatch(defaults)
}

export function useCharadesMatch(defaults: CharadesSettings) {
  const match = useReducer(charadesReducer, defaults, loadCharades)
  const { settings } = match[0]
  useEffect(() => {
    if (settingsError(settings)) return
    try {
      localStorage.setItem(charadesKeys[settings.variant], JSON.stringify(settings))
    } catch { /* Settings remain usable in memory. */ }
  }, [settings])
  return match
}

export function loadSettings(): Settings {
  try {
    const parsed: Settings = JSON.parse(localStorage.getItem(key) ?? 'null')
    if (parsed) {
      // Older saved setups predate the voting preference.
      const settings = { ...defaults, ...parsed }
      if (!validate(settings)) return settings
    }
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
