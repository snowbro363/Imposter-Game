import { useReducer } from 'react'
import type { GameContext, GameController } from '../../app/types'
import { loadPersisted, useSaveEffect } from '../../shared/hooks/usePersisted'
import { decks } from './decks'
import { HigherLower } from './HigherLower'
import { initialSettings, newMatch, reducer, settingsError, type Settings } from './logic'

export const storageKey = 'higher-lower.settings.v1'

/** Read the last setup, dropping decks that no longer exist. */
export function loadSettings(): Settings {
  return loadPersisted(storageKey, initialSettings, saved => {
    if (typeof saved !== 'object' || saved === null) return undefined
    const value = { ...initialSettings, ...saved } as Settings
    const settings = { ...value, decks: Array.isArray(value.decks) ? value.decks.filter(id => decks.some(d => d.id === id)) : initialSettings.decks }
    return settingsError(settings) ? undefined : settings
  })
}

export function useHigherLower({ home }: GameContext): GameController {
  const [match, send] = useReducer(reducer, undefined, () => newMatch(loadSettings()))
  useSaveEffect(storageKey, match.settings, !settingsError(match.settings))
  const { phase } = match
  return {
    screen: <HigherLower match={match} send={send} home={home}/>,
    // A guess and its reveal share one screen, so the number can count up in place.
    screenKey: 'higher-lower-' + (phase === 'guess' || phase === 'reveal' ? 'card-' + (phase === 'guess' ? match.played : match.played - 1) : phase),
    atSetup: phase === 'setup',
    finished: phase === 'results',
    privateView: false,
    toSetup: () => send({ type: 'setup' }),
  }
}
