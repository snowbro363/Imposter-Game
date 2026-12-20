import { useReducer } from 'react'
import type { GameContext, GameController } from '../../app/types'
import { starterPacks } from '../../content/prompts/mind-meld'
import { loadPersisted, useSaveEffect } from '../../shared/hooks/usePersisted'
import { initialSettings, newMatch, reducer, settingsError, type Settings } from './logic'
import { MindMeld } from './MindMeld'

export const storageKey = 'mind-meld.settings.v1'

/** Read the last setup, dropping packs that no longer exist. */
export function loadSettings(): Settings {
  return loadPersisted(storageKey, initialSettings, saved => {
    if (typeof saved !== 'object' || saved === null) return undefined
    const value = { ...initialSettings, ...saved } as Settings
    const packs = Array.isArray(value.packs)
      ? value.packs.filter(id => starterPacks.some(p => p.id === id)) : initialSettings.packs
    const settings = { ...value, packs }
    return settingsError(settings) ? undefined : settings
  })
}

export function useMindMeld({ paused, home }: GameContext): GameController {
  const [match, send] = useReducer(reducer, undefined, () => newMatch(loadSettings()))
  useSaveEffect(storageKey, match.settings, !settingsError(match.settings))
  const { phase } = match
  const tries = match.turns[match.current]?.attempts.length ?? 0
  return {
    screen: <MindMeld match={match} send={send} paused={paused} home={home}/>,
    screenKey: 'mind-meld-' + phase + '-' + match.current + '-' + tries,
    atSetup: phase === 'setup',
    finished: phase === 'results',
    privateView: false,
    toSetup: () => send({ type: 'setup' }),
  }
}
