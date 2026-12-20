import { useReducer } from 'react'
import type { GameContext, GameController } from '../../app/types'
import { spectrumPacks } from '../../content/prompts/on-the-scale'
import { loadPersisted, useSaveEffect } from '../../shared/hooks/usePersisted'
import { initialSettings, newMatch, reducer, settingsError, type Settings, type Team } from './logic'
import { OnTheScale } from './OnTheScale'

export const storageKey = 'on-the-scale.settings.v1'

const isTeam = (team: unknown): team is Team => typeof team === 'object' && team !== null &&
  typeof (team as Team).name === 'string' && Array.isArray((team as Team).players)

/** Read the last setup, dropping packs that no longer exist. */
export function loadSettings(): Settings {
  return loadPersisted(storageKey, initialSettings, saved => {
    if (typeof saved !== 'object' || saved === null) return undefined
    const value = { ...initialSettings, ...saved } as Settings
    if (!Array.isArray(value.teams) || value.teams.length !== 2 || !value.teams.every(isTeam)) return undefined
    if (!Array.isArray(value.players) || !Array.isArray(value.packs) || typeof value.bonus !== 'boolean') return undefined
    const settings = { ...value, packs: value.packs.filter(id => spectrumPacks.some(p => p.id === id)) }
    return settingsError(settings) ? undefined : settings
  })
}

export function useOnTheScale({ paused, home }: GameContext): GameController {
  const [match, send] = useReducer(reducer, undefined, () => newMatch(loadSettings()))
  useSaveEffect(storageKey, match.settings, !settingsError(match.settings))
  const { phase } = match
  return {
    screen: <OnTheScale match={match} send={send} paused={paused} home={home}/>,
    screenKey: 'on-the-scale-' + phase + '-' + match.turn,
    atSetup: phase === 'setup',
    finished: phase === 'results',
    privateView: phase === 'clue',
    toSetup: () => send({ type: 'setup' }),
  }
}
