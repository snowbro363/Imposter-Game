import { useReducer } from 'react'
import type { GameContext, GameController } from '../../app/types'
import { beatSets } from '../../content/prompts/beat-say'
import { loadPersisted, useSaveEffect } from '../../shared/hooks/usePersisted'
import { initialSettings, newMatch, reducer, settingsError, type Settings } from './logic'
import { SaktoBeat } from './SaktoBeat'

export const storageKey = 'sakto-beat.settings.v1'

/** Read the last setup, dropping picture sets that no longer exist. */
export function loadSettings(): Settings {
  return loadPersisted(storageKey, initialSettings, saved => {
    if (typeof saved !== 'object' || saved === null) return undefined
    const value = { ...initialSettings, ...saved } as Settings
    const sets = Array.isArray(value.sets) ? value.sets.filter(id => beatSets.some(s => s.id === id)) : []
    const settings = { ...value, sets: sets.length ? sets : initialSettings.sets }
    return settingsError(settings) ? undefined : settings
  })
}

export function useSaktoBeat({ paused, home }: GameContext): GameController {
  const [match, send] = useReducer(reducer, undefined, () => newMatch(loadSettings()))
  useSaveEffect(storageKey, match.settings, !settingsError(match.settings))
  const { phase } = match
  return {
    screen: <SaktoBeat match={match} send={send} paused={paused} home={home}/>,
    // Judging and replaying keep one key per run, so only a new turn animates the screen.
    screenKey: 'sakto-beat-' + (phase === 'play' || phase === 'judge' ? 'run' : phase) + '-' + match.runs,
    atSetup: phase === 'setup',
    finished: phase === 'results',
    privateView: false,
    toSetup: () => send({ type: 'setup' }),
  }
}
