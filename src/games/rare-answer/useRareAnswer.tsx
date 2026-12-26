import { useReducer } from 'react'
import type { GameContext, GameController } from '../../app/types'
import { rarePacks } from '../../content/prompts/rare-answer'
import { loadPersisted, useSaveEffect } from '../../shared/hooks/usePersisted'
import { initialSettings, newMatch, reducer, settingsError, type Settings } from './logic'
import { RareAnswer } from './RareAnswer'

export const storageKey = 'rare-answer.settings.v1'

/** Read the last setup, dropping packs that no longer exist. */
export function loadSettings(): Settings {
  return loadPersisted(storageKey, initialSettings, saved => {
    if (typeof saved !== 'object' || saved === null) return undefined
    const value = { ...initialSettings, ...saved } as Settings
    const settings = { ...value, packs: Array.isArray(value.packs) ? value.packs.filter(id => rarePacks.some(p => p.id === id)) : initialSettings.packs }
    return settingsError(settings) ? undefined : settings
  })
}

export function useRareAnswer({ paused, home }: GameContext): GameController {
  const [match, send] = useReducer(reducer, undefined, () => newMatch(loadSettings()))
  useSaveEffect(storageKey, match.settings, !settingsError(match.settings))
  const { phase } = match
  return {
    screen: <RareAnswer match={match} send={send} paused={paused} home={home}/>,
    screenKey: 'rare-answer-' + phase + '-' + match.round + (phase === 'handoff' || phase === 'write' ? '-' + match.writer : ''),
    atSetup: phase === 'setup',
    finished: phase === 'results',
    // A typed answer must not linger while the phone changes hands.
    privateView: phase === 'write',
    toSetup: () => send({ type: 'setup' }),
  }
}
