import { useReducer } from 'react'
import type { GameContext, GameController } from '../../app/types'
import { mostLikelyPacks } from '../../content/prompts/most-likely'
import { loadPersisted, useSaveEffect } from '../../shared/hooks/usePersisted'
import { initialSettings, newMatch, reducer, settingsError, type Settings } from './logic'
import { MostLikely } from './MostLikely'

export const storageKey = 'most-likely.settings.v1'

/** Read the last setup, dropping packs that no longer exist. */
export function loadSettings(): Settings {
  return loadPersisted(storageKey, initialSettings, saved => {
    if (typeof saved !== 'object' || saved === null) return undefined
    const value = { ...initialSettings, ...saved } as Settings
    const packs = Array.isArray(value.packs)
      ? value.packs.filter(id => mostLikelyPacks.some(p => p.id === id)) : initialSettings.packs
    const settings = { ...value, packs }
    return settingsError(settings) ? undefined : settings
  })
}

export function useMostLikely({ paused, home }: GameContext): GameController {
  const [match, send] = useReducer(reducer, undefined, () => newMatch(loadSettings()))
  useSaveEffect(storageKey, match.settings, !settingsError(match.settings))
  const { phase } = match
  return {
    screen: <MostLikely match={match} send={send} paused={paused} home={home}/>,
    screenKey: 'most-likely-' + phase + '-' + match.round + (phase === 'handoff' || phase === 'ballot' ? '-' + match.voter : ''),
    atSetup: phase === 'setup',
    finished: phase === 'awards',
    // A ballot leaves no trace: the next screen replaces it instantly.
    privateView: phase === 'ballot',
    toSetup: () => send({ type: 'setup' }),
  }
}
